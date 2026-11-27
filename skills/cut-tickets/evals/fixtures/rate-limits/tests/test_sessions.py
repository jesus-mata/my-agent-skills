from api.sessions.store import SessionStore


async def test_session_is_valid_until_its_ttl(frozen_clock):
    store = SessionStore(clock=frozen_clock)
    await store.create("s1", agent_id=7)
    assert await store.agent_for("s1") == 7

    frozen_clock.now += 3601
    assert await store.agent_for("s1") is None


async def test_back_office_rejects_a_request_without_a_session(client):
    response = await client.patch("/admin/tenants/1", json={"plan": "enterprise"})
    assert response.status_code == 401
