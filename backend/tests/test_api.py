"""Backend API and configuration unit tests."""

from fastapi.testclient import TestClient

from app.main import app
from app.services.settings_service import settings_service

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "service" in data
    assert "version" in data
    assert "timestamp" in data


def test_settings_get_and_update() -> None:
    settings_service.reset_settings()

    get_resp = client.get("/api/settings")
    assert get_resp.status_code == 200
    defaults = get_resp.json()
    assert defaults["confidence_threshold"] == 0.72
    assert defaults["cooldown_ms"] == 1200
    assert defaults["frame_skip"] == 1

    put_resp = client.put(
        "/api/settings",
        json={
            "confidence_threshold": 0.8,
            "cooldown_ms": 1500,
            "frame_skip": 2,
            "mirror_camera": False,
        },
    )
    assert put_resp.status_code == 200
    updated = put_resp.json()
    assert updated["confidence_threshold"] == 0.8
    assert updated["cooldown_ms"] == 1500
    assert updated["frame_skip"] == 2
    assert updated["mirror_camera"] is False

    settings_service.reset_settings()


def test_settings_validation_rejects_out_of_range() -> None:
    bad_conf = client.put("/api/settings", json={"confidence_threshold": 1.5})
    assert bad_conf.status_code == 422

    bad_skip = client.put("/api/settings", json={"frame_skip": 10})
    assert bad_skip.status_code == 422


def test_session_lifecycle() -> None:
    start_resp = client.post(
        "/api/session/start", json={"camera_label": "Integrated Webcam"}
    )
    assert start_resp.status_code == 200
    started = start_resp.json()
    assert started["status"] == "active"
    assert started["session_id"] is not None
    assert started["camera_label"] == "Integrated Webcam"

    status_resp = client.get("/api/session/status")
    assert status_resp.status_code == 200
    assert status_resp.json()["status"] == "active"

    stop_resp = client.post("/api/session/stop")
    assert stop_resp.status_code == 200
    stopped = stop_resp.json()
    assert stopped["status"] == "idle"
    assert stopped["stopped_at"] is not None


def test_unknown_api_endpoint_returns_404() -> None:
    resp = client.get("/api/nonexistent")
    assert resp.status_code == 404
