import React, { useEffect } from "react";
import { TriangleAlert, X } from "lucide-react";
import { timeAgo } from "../utils/notifications";
import "../styling/components/urgentAlert.css";

const UrgentAlert = ({ alerts, onView, onDismiss, onDismissAll }) => {
    const alert = alerts[alerts.length - 1];
    const extra = alerts.length - 1;
    const alertId = alert?.id;

    useEffect(() => {
        if (!alertId) return;
        try {
            navigator.vibrate?.([180, 90, 180]);
        } catch {
            return;
        }
    }, [alertId]);

    if (!alert) return null;

    return (
        <div className="urgent-alert">
            <div className="urgent-alert__card" key={alert.id} role="alert" aria-live="assertive">
                <span className="urgent-alert__icon" aria-hidden="true">
                    <TriangleAlert size={22} strokeWidth={2.4} />
                </span>
                <div className="urgent-alert__text">
                    <span className="urgent-alert__eyebrow">
                        urgent message
                        {extra > 0 && <em>+{extra} more</em>}
                    </span>
                    <strong>
                        {alert.senderName}
                        {alert.isGroup && <span className="urgent-alert__where"> in All Caregivers</span>}
                    </strong>
                    <p>{alert.preview}</p>
                    <span className="urgent-alert__meta">{timeAgo(alert.createdAt)}</span>
                </div>
                <button
                    type="button"
                    className="urgent-alert__close"
                    onClick={() => onDismiss(alert.id)}
                    aria-label="Dismiss urgent alert"
                >
                    <X size={15} strokeWidth={2.6} />
                </button>
                <div className="urgent-alert__actions">
                    <button type="button" className="urgent-alert__btn urgent-alert__btn--view" onClick={() => onView(alert)}>
                        open chat
                    </button>
                    {extra > 0 ? (
                        <button type="button" className="urgent-alert__btn" onClick={onDismissAll}>
                            dismiss all
                        </button>
                    ) : (
                        <button type="button" className="urgent-alert__btn" onClick={() => onDismiss(alert.id)}>
                            later
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UrgentAlert;
