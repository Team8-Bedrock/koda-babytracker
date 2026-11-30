import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Bell,
  Home,
  PlusSquare,
  BarChart2,
  MessageCircle,
  Settings as SettingsIcon,
  ChevronDown,
  CheckCircle2,
  CalendarClock,
  UserPlus,
  CloudOff,
  TriangleAlert,
  X,
  Sparkles,
  StickyNote,
} from "lucide-react";
import { getCurrentUserId, getSelectedChildForUser, setSelectedChildForUser } from "../utils/authStorage";
import { getPageLabel, getPillFontSize } from "../constants/pageLabels";
import { API_URL } from "../config";
import HabitatBackground from "./HabitatBackground";
import { getAvatarById } from "../constants/avatars";
import NavIconButton from "./NavIconButton";
import MoodBuddy from "./MoodBuddy";
import NightTheme from "./NightTheme";
import Backdrop, { WelcomeBackdrop } from "./backdrop";
import ChildSwitchOverlay, { startChildSwitch } from "./childSwitch";
import TravelOverlay from "./Traveloverlay";
import CaregiverLinkPrompt from "./Caregiverlinkprompt";
import {
  addNotification,
  clearNotifications,
  dismissNotification,
  getDismissedIds,
  getNotifications,
  notificationKind,
  removeNotification,
  timeAgo,
} from "../utils/notifications";

import CharacterHead from "./CharacterHead";
import "../styling/global/layout.css";
import UrgentAlert from "./UrgentAlert";

const KIND_ICONS = {
  caregiver: UserPlus,
  schedule: CalendarClock,
  chat: MessageCircle,
  offline: CloudOff,
  note: StickyNote,
  routine: TriangleAlert,
  urgent: TriangleAlert,
  general: Sparkles,
};

const NOTE_FRESH_MS = 7 * 24 * 60 * 60 * 1000;
const URGENT_FRESH_MS = 60 * 60 * 1000;

const urgentPreview = (message) => {
  if (message.kind === "photo") return "sent an urgent photo";
  if (message.kind === "voice") return "sent an urgent voice message";
  const body = String(message.text || "").trim();
  return body.length > 140 ? `${body.slice(0, 140)}…` : body;
};

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedChild, setSelectedChild] = useState(() => getSelectedChildForUser());
  const [logoFailed, setLogoFailed] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [childOptions, setChildOptions] = useState([]);
  const [headerLabel, setHeaderLabel] = useState("");
  const [switchKey, setSwitchKey] = useState(0);
  const [notifications, setNotifications] = useState(getNotifications);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [urgentAlerts, setUrgentAlerts] = useState([]);
  const [role, setRole] = useState(() => {
    try {
      return sessionStorage.getItem(`koda-role:${getCurrentUserId()}`) || null;
    } catch {
      return null;
    }
  });
  const [roleResolved, setRoleResolved] = useState(() => {
    try {
      return Boolean(sessionStorage.getItem(`koda-role:${getCurrentUserId()}`));
    } catch {
      return false;
    }
  });
  const isCaregiver = role === "caregiver";
  const switcherRef = useRef(null);
  const notificationsRef = useRef(null);
  const isActivityLogPage = location.pathname.toLowerCase() === "/add-activity";
  const isDashboardPage = location.pathname.toLowerCase() === "/parentdashboard";
  const activePath = location.pathname.replace(/\/+$/, "").toLowerCase();
  const selectedAvatar = getAvatarById(selectedChild?.avatar);
  const activePathRef = useRef(activePath);

  useEffect(() => {
    activePathRef.current = activePath;
    if (activePath === "/chat") setUrgentAlerts([]);
  }, [activePath]);

  useEffect(() => {
    const savedChild = getSelectedChildForUser();
    if (savedChild) setSelectedChild(savedChild);

    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API_URL}/api/children`, { headers: { "x-auth-token": token } })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setChildOptions(Array.isArray(data) ? data : []))
      .catch(() => setChildOptions([]));
  }, []);

  useEffect(() => {
    const updateChild = (event) => {
      const child = event.detail?.child;
      if (!child) return;
      setSelectedChild(child);
      setChildOptions((current) => (
        current.some((option) => option._id === child._id)
          ? current.map((option) => (option._id === child._id ? child : option))
          : [...current, child]
      ));
    };
    window.addEventListener("koda-selected-child-updated", updateChild);
    return () => window.removeEventListener("koda-selected-child-updated", updateChild);
  }, []);

  useEffect(() => {
    const update = () => setNotifications(getNotifications());
    window.addEventListener("koda-notifications-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("koda-notifications-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return undefined;
    const close = (event) => {
      if (!notificationsRef.current?.contains(event.target)) setNotificationsOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [notificationsOpen]);

  useEffect(() => {
    const childId = selectedChild?._id;
    const token = localStorage.getItem("token");
    if (!childId || !token || !roleResolved) return undefined;
    let active = true;
    const checkChat = async () => {
      try {
        const response = await fetch(`${API_URL}/api/chat/${childId}/messages?with=all`, {
          headers: { "x-auth-token": token },
        });
        if (!response.ok) return;
        const messages = await response.json();
        if (!active || !Array.isArray(messages)) return;
        const currentUserId = getCurrentUserId();
        const seenKey = `chatNotificationsSeen:${currentUserId}:${childId}`;
        let seen = [];
        try {
          const savedSeen = JSON.parse(localStorage.getItem(seenKey) || "[]");
          seen = Array.isArray(savedSeen) ? savedSeen : [];
        } catch (error) {
          console.error("Could not read seen chat notifications:", error);
        }
        const seenIds = new Set(Array.isArray(seen) ? seen : []);

        const incomingMessages = messages
          .filter((message) => {
            const senderId = message.senderId?._id || message.senderId;
            const isIncoming = String(senderId) !== String(currentUserId);
            return isIncoming && !seenIds.has(message._id);
          });

        const threadKeyOf = (message) => {
          const senderId = String(message.senderId?._id || message.senderId);
          return (message.recipientId || role === "caregiver") ? senderId : "group";
        };

        const threads = new Map();
        const freshUrgent = [];
        incomingMessages.forEach((message) => {
          const threadKey = threadKeyOf(message);
          if (message.urgent) {
            const senderName = message.senderId?.username || "someone";
            const preview = urgentPreview(message);
            const createdAt = new Date(message.createdAt).getTime() || Date.now();
            addNotification({
              id: `urgent:${message._id}`,
              title: `urgent from ${senderName}`,
              message: threadKey === "group" ? `in All Caregivers: ${preview}` : preview,
              path: "/chat",
              state: { with: threadKey },
              notificationType: "urgent-chat",
            });
            if (Date.now() - createdAt < URGENT_FRESH_MS) {
              freshUrgent.push({
                id: String(message._id),
                senderName,
                preview,
                threadKey,
                isGroup: threadKey === "group",
                createdAt,
              });
            }
            return;
          }
          if (!threads.has(threadKey)) threads.set(threadKey, []);
          threads.get(threadKey).push(message);
        });
        threads.forEach((items, threadKey) => {
          const latestMessage = items[items.length - 1];
          const senderName = latestMessage.senderId?.username || "someone";
          const isFamilyBroadcast = threadKey === "group";
          addNotification({
            groupId: `chat:${childId}:${threadKey}`,
            title: isFamilyBroadcast ? `${senderName} in All Caregivers` : senderName,
            path: "/chat",
            state: { with: threadKey },
            message: `${items.length} new ${items.length === 1 ? "message" : "messages"}`,
            count: items.length,
          });
        });
        incomingMessages.forEach((message) => seenIds.add(message._id));

        if (freshUrgent.length && activePathRef.current !== "/chat") {
          setUrgentAlerts((current) => {
            const known = new Set(current.map((item) => item.id));
            return [...current, ...freshUrgent.filter((item) => !known.has(item.id))];
          });
          if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
            const latest = freshUrgent[freshUrgent.length - 1];
            try {
              new Notification(`Urgent from ${latest.senderName}`, {
                body: latest.preview,
                tag: `koda-urgent-${latest.id}`,
                requireInteraction: true,
              });
            } catch (error) {
              console.error("Could not show system notification:", error);
            }
          }
        }

        localStorage.setItem(seenKey, JSON.stringify([...seenIds].slice(-500)));
      } catch (error) {
        console.error("Could not check chat notifications:", error);
      }
    };
    checkChat();
    const interval = setInterval(checkChat, 8000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [selectedChild?._id, role, roleResolved]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = getCurrentUserId();
    if (!token || !userId || role) {
      setRoleResolved(true);
      return undefined;
    }
    let active = true;
    fetch(`${API_URL}/api/auth/me`, { headers: { "x-auth-token": token } })
      .then((res) => (res.ok ? res.json() : null))
      .then((user) => {
        if (!user?.role) return;
        try {
          sessionStorage.setItem(`koda-role:${userId}`, user.role);
        } catch {
          return;
        } finally {
          setRole(user.role);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (active) setRoleResolved(true);
      });
    return () => {
      active = false;
    };
  }, [role]);

  useEffect(() => {
    if (isCaregiver && location.pathname.toLowerCase() === "/analytics") {
      navigate("/ParentDashboard", { replace: true });
    }
  }, [isCaregiver, location.pathname, navigate]);

  useEffect(() => {
    if (!location.state?.openProfile) return undefined;
    const timer = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("koda-open-profile"));
    }, 500);
    return () => clearTimeout(timer);
  }, [location.key, location.state]);

  useEffect(() => {
    const childId = selectedChild?._id;
    const token = localStorage.getItem("token");
    const userId = getCurrentUserId();
    if (!isCaregiver || !childId || !token || !userId) return undefined;
    let active = true;
    const seenKey = `notesSeen:${userId}:${childId}`;

    const checkNotes = async () => {
      try {
        const response = await fetch(`${API_URL}/api/child-notes/${childId}`, {
          headers: { "x-auth-token": token },
        });
        if (!response.ok || !active) return;
        const data = await response.json();
        if (data?.isParent) return;
        const notes = Array.isArray(data?.notes) ? data.notes : [];
        let seen = [];
        try {
          const saved = JSON.parse(localStorage.getItem(seenKey) || "[]");
          seen = Array.isArray(saved) ? saved : [];
        } catch {
          seen = [];
        }
        const seenIds = new Set(seen);
        const childName = selectedChild?.name || "your little one";

        notes.forEach((note) => {
          if (seenIds.has(note._id)) return;
          seenIds.add(note._id);
          const stamp = new Date(note.updatedAt || note.createdAt).getTime();
          if (!Number.isFinite(stamp) || Date.now() - stamp > NOTE_FRESH_MS) return;
          const topic = String(note.label || "note").toLowerCase();
          const body = String(note.text || "").trim();
          addNotification({
            id: `note:${note._id}`,
            title: `new note about ${childName}`,
            message: `${topic}: ${body.length > 90 ? `${body.slice(0, 90)}…` : body}`,
            path: "/ParentDashboard",
            state: { openProfile: true },
            notificationType: "note",
          });
        });

        localStorage.setItem(seenKey, JSON.stringify([...seenIds].slice(-300)));
      } catch (error) {
        console.error("Could not check shared notes:", error);
      }
    };

    checkNotes();
    const interval = setInterval(checkNotes, 20000);
    window.addEventListener("focus", checkNotes);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", checkNotes);
    };
  }, [isCaregiver, selectedChild?._id, selectedChild?.name]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = getCurrentUserId();
    if (!token || !userId || isCaregiver) return undefined;
    const skipKey = `koda-not-parent:${userId}`;
    if (sessionStorage.getItem(skipKey)) return undefined;
    let active = true;
    let interval = null;

    const checkRequests = async () => {
      try {
        const response = await fetch(`${API_URL}/api/caregiver-links/requests`, {
          headers: { "x-auth-token": token },
        });
        if (response.status === 403) {
          sessionStorage.setItem(skipKey, "1");
          clearInterval(interval);
          return;
        }
        if (!response.ok || !active) return;
        const data = await response.json();
        const links = Array.isArray(data?.links) ? data.links : [];
        const pendingIds = new Set();
        const dismissed = getDismissedIds();
        const existing = getNotifications();

        links
          .filter((link) => link.status === "pending")
          .forEach((link) => {
            const id = `caregiver-request:${link.id}`;
            pendingIds.add(id);
            if (dismissed.has(id) || existing.some((item) => item.id === id)) return;
            const name = link.caregiver?.username || "someone";
            addNotification({
              id,
              title: "new caregiver request",
              message: `${name} wants to help look after your little one. tap to review.`,
              path: "/account",
              state: { openCategory: "caretaker" },
              notificationType: "caregiver-request",
            });
          });

        existing
          .filter((item) => item.notificationType === "caregiver-request" && !pendingIds.has(item.id))
          .forEach((item) => removeNotification(item.id));
      } catch (error) {
        console.error("Could not check caregiver requests:", error);
      }
    };

    checkRequests();
    interval = setInterval(checkRequests, 20000);
    const onFocus = () => checkRequests();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [isCaregiver]);

  useEffect(() => {
    if (!isSwitcherOpen) return;

    const onClickOutside = (event) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target)) {
        setIsSwitcherOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [isSwitcherOpen]);

  useEffect(() => {
    const updateHeader = (event) => setHeaderLabel(event.detail?.label || "");
    window.addEventListener("koda-header-label", updateHeader);
    return () => window.removeEventListener("koda-header-label", updateHeader);
  }, []);

  const headerChild = isCaregiver
    ? childOptions.find((child) => child._id === selectedChild?._id) || childOptions[0]
    : selectedChild;
  const pageLabel = headerLabel || (headerChild?.name
    ? getPageLabel(location.pathname, headerChild.name)
    : isCaregiver
      ? ""
      : getPageLabel(location.pathname, "Gracie"));
  const showChildSwitcher = roleResolved && (!isCaregiver || Boolean(headerChild?._id));
  const showLinkChildSwitcher = roleResolved && isCaregiver && !headerChild?._id;

  const handleSelectChild = (child) => {
    setIsSwitcherOpen(false);
    if (selectedChild?._id === child._id) return;
    startChildSwitch(child, switcherRef.current, () => {
      setSelectedChildForUser(child);
      setSelectedChild(child);
      setHeaderLabel("");
      setSwitchKey((k) => k + 1);
    });
  };

  const handleNotificationPress = (notification) => {
    const keep = ["schedule-reminder", "caregiver-request", "note", "routine-alert"].includes(notification.notificationType);
    if (!keep) {
      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id)
      );
      removeNotification(notification.id);
    }
    if (notification.path) {
      setNotificationsOpen(false);
      navigate(notification.path, notification.state ? { state: notification.state } : undefined);
    }
  };

  const handleUrgentView = (alert) => {
    setUrgentAlerts([]);
    removeNotification(`urgent:${alert.id}`);
    setNotificationsOpen(false);
    navigate("/chat", { state: { with: alert.threadKey } });
  };

  const handleUrgentDismiss = (id) => {
    setUrgentAlerts((current) => current.filter((item) => item.id !== id));
  };

  const handleDismiss = (event, notification) => {
    event.stopPropagation();
    setNotifications((current) => current.filter((item) => item.id !== notification.id));
    dismissNotification(notification);
  };

  const hasUrgent = notifications.some((item) => item.notificationType === "urgent-chat");

  const sortedNotifications = [...notifications].sort((a, b) => {
    const rank = (n) => {
      if (n.notificationType === "urgent-chat") return 0;
      if (n.notificationType === "caregiver-request") return 1;
      return 2;
    };
    return rank(a) - rank(b) || (b.createdAt || 0) - (a.createdAt || 0);
  });

  return (
    <div className="layout-mobile-frame">
      <NightTheme />
      <ChildSwitchOverlay />
      <TravelOverlay />
      <CaregiverLinkPrompt isCaregiver={isCaregiver} hasChild={Boolean(selectedChild?._id)} />
      <UrgentAlert
        alerts={urgentAlerts}
        onView={handleUrgentView}
        onDismiss={handleUrgentDismiss}
        onDismissAll={() => setUrgentAlerts([])}
      />
      {!selectedChild ? (
        <WelcomeBackdrop />
      ) : isDashboardPage ? (
        <>
          <HabitatBackground key={`habitat-${switchKey}`} />
          {selectedChild ? <MoodBuddy key={`buddy-${selectedChild._id}-${switchKey}`} child={selectedChild} /> : null}
        </>
      ) : (
        <Backdrop animal={selectedAvatar?.id || selectedChild?.avatar} />
      )}

      <header className="layout-header">
        <button
          type="button"
          onClick={() => navigate("/ParentDashboard")}
          aria-label="Go to home"
          className="layout-logo-btn"
        >
          {logoFailed ? (
            <div className="koda-logo koda-logo-corner layout-logo-fallback">koda</div>
          ) : (
            <img
              src="/assets/koda-logo.png"
              alt="Koda"
              className="koda-logo koda-logo-corner"
              onError={() => setLogoFailed(true)}
            />
          )}
        </button>

        {isActivityLogPage ? (
          <div className="name-dropdown-btn layout-name-pill-static">
            Activity Log
          </div>
        ) : showChildSwitcher ? (
          <div className="child-switcher" ref={switcherRef}>
            <button
              className="name-dropdown-btn"
              onClick={() => setIsSwitcherOpen((prev) => !prev)}
              style={{ "--pill-font-size": `${getPillFontSize(pageLabel)}px` }}
            >
              <span>{pageLabel}</span>
              <ChevronDown size={14} strokeWidth={2.5} className="layout-name-pill-chevron" />
            </button>

            {isSwitcherOpen && (
              <div className="child-switcher-menu">
                <style>{"@keyframes kcsItemIn{from{opacity:0;transform:translateY(-6px) scale(0.96)}to{opacity:1;transform:none}}"}</style>
                {childOptions.length > 0 ? (
                  childOptions.map((child, index) => (
                    <button
                      key={child._id}
                      type="button"
                      className={`child-switcher-item ${headerChild?._id === child._id ? "child-switcher-item--active" : ""}`}
                      onClick={() => handleSelectChild(child)}
                      style={{ animation: `kcsItemIn 0.28s cubic-bezier(.2,1.3,.4,1) ${index * 0.05}s both` }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        <CharacterHead child={child} size={30} style={{ background: "rgba(255,255,255,0.55)", boxShadow: "inset 0 0 0 1.5px rgba(90,70,53,0.18)" }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{child.name}</span>
                      </span>
                      {headerChild?._id === child._id && <CheckCircle2 size={14} />}
                    </button>
                  ))
                ) : (
                  <p className="child-switcher-empty">no child profiles yet</p>
                )}
              </div>
            )}
          </div>
        ) : showLinkChildSwitcher ? (
          <div className="child-switcher" ref={switcherRef}>
            <button
              type="button"
              className="name-dropdown-btn"
              onClick={() => setIsSwitcherOpen((prev) => !prev)}
              aria-expanded={isSwitcherOpen}
              aria-label="Link a child"
              style={{ "--pill-font-size": `${getPillFontSize("Link Child")}px` }}
            >
              <span>Link Child</span>
              <ChevronDown size={14} strokeWidth={2.5} className="layout-name-pill-chevron" />
            </button>
            {isSwitcherOpen && (
              <div className="child-switcher-menu">
                <button
                  type="button"
                  className="child-switcher-item child-switcher-item--add"
                  onClick={() => {
                    setIsSwitcherOpen(false);
                    navigate("/account", { state: { openCategory: "caretaker" } });
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <UserPlus size={16} aria-hidden="true" />
                    Link a child
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : null}

        <div className="header-notifications" ref={notificationsRef}>
          <NavIconButton
            icon={Bell}
            size={20}
            strokeWidth={1.6}
            onClick={() => setNotificationsOpen((open) => !open)}
            aria-label="Open notifications"
            className="header-bell-btn"
          />
          {notifications.length > 0 && (
            <span
              className={`header-notification-dot ${hasUrgent ? "header-notification-dot--urgent" : ""}`}
              aria-hidden="true"
            >
              {notifications.length > 9 ? "9+" : notifications.length}
            </span>
          )}
          {notificationsOpen && (
            <div className="notifications-menu" role="region" aria-label="Notifications">
              <div className="notifications-menu__head">
                <h2>notifications</h2>
                {notifications.length > 0 && (
                  <button type="button" className="notifications-menu__clear" onClick={clearNotifications}>
                    clear all
                  </button>
                )}
              </div>
              {sortedNotifications.length ? (
                <ul className="notifications-list">
                  {sortedNotifications.map((notification) => {
                    const kind = notificationKind(notification);
                    const Icon = KIND_ICONS[kind] || Sparkles;
                    const when = timeAgo(notification.createdAt);
                    return (
                      <li key={notification.id} className={`notification-item notification-item--${kind}`}>
                        <button
                          type="button"
                          className="notification-item__main"
                          onClick={() => handleNotificationPress(notification)}
                        >
                          <span className="notification-item__icon" aria-hidden="true">
                            <Icon size={17} strokeWidth={2.2} />
                          </span>
                          <span className="notification-item__text">
                            <strong>{notification.title}</strong>
                            <span>{String(notification.message || "").replace(`${notification.title} — `, "")}</span>
                            {(when || kind === "caregiver") && (
                              <span className="notification-item__meta">
                                {kind === "caregiver" && <em>review</em>}
                                {when}
                              </span>
                            )}
                          </span>
                        </button>
                        <button
                          type="button"
                          className="notification-item__dismiss"
                          onClick={(event) => handleDismiss(event, notification)}
                          aria-label={`Dismiss ${notification.title}`}
                        >
                          <X size={14} strokeWidth={2.4} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="notifications-empty">
                  <span className="notifications-empty__icon" aria-hidden="true">
                    <Bell size={20} strokeWidth={2} />
                  </span>
                  <strong>all caught up</strong>
                  <span>we'll ring the bell when something needs you.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>


      <React.Fragment key={`page-${switchKey}`}>{children}</React.Fragment>


      <nav className="layout-bottom-nav">
        <NavIconButton
          icon={Home}
          className={activePath === "/parentdashboard" ? "nav-icon-btn--active" : ""}
          aria-label="Home"
          aria-current={activePath === "/parentdashboard" ? "page" : undefined}
          onClick={() => navigate("/ParentDashboard")}
        />
        <NavIconButton
          icon={PlusSquare}
          className={activePath === "/add-activity" ? "nav-icon-btn--active" : ""}
          aria-label="Add activity"
          aria-current={activePath === "/add-activity" ? "page" : undefined}
          onClick={() => navigate("/add-activity")}
        />
        {!isCaregiver && (
          <NavIconButton
            icon={BarChart2}
            strokeWidth={2}
            className={activePath === "/analytics" ? "nav-icon-btn--active" : ""}
            aria-label="Analytics"
            aria-current={activePath === "/analytics" ? "page" : undefined}
            onClick={() => navigate("/analytics")}
          />
        )}
        <NavIconButton
          icon={MessageCircle}
          className={activePath === "/chat" ? "nav-icon-btn--active" : ""}
          aria-label="Chat"
          aria-current={activePath === "/chat" ? "page" : undefined}
          onClick={() => navigate("/chat")}
        />
        <NavIconButton
          icon={SettingsIcon}
          className={activePath === "/account" ? "nav-icon-btn--active" : ""}
          aria-label="Settings"
          aria-current={activePath === "/account" ? "page" : undefined}
          onClick={() => navigate("/account")}
        />
      </nav>
    </div>
  );
};

export default Layout;