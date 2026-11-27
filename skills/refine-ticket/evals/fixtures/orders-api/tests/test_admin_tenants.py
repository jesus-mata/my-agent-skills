from api.sessions.store import SessionStore


async def test_support_agent_changes_a_tenant_plan(client, seeded_tenant):
    await SessionStore().create("s1", agent_id=7)
    response = await client.patch(
        f"/admin/tenants/{seeded_tenant.id}", json={"plan": "enterprise"}, cookies={"session_id": "s1"}
    )
    assert response.status_code == 200
    assert response.json()["plan"] == "enterprise"
