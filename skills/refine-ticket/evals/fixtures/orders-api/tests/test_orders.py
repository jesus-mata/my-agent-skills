async def test_a_tenant_lists_its_orders_with_any_of_its_api_keys(client, seeded_tenant):
    for key in seeded_tenant.keys:
        response = await client.get("/orders", headers={"X-API-Key": key})
        assert response.status_code == 200
        assert response.json()["tenant_id"] == seeded_tenant.id


async def test_an_unknown_api_key_is_rejected(client):
    response = await client.get("/orders", headers={"X-API-Key": "nope"})
    assert response.status_code == 401
