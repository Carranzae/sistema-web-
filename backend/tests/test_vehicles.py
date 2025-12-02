import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.fixture
def auth_token(test_user_data):
    """Obtiene token de autenticación"""
    # Registrar usuario
    client.post("/api/v1/auth/register", json=test_user_data)
    
    # Login
    response = client.post(
        "/api/v1/auth/login",
        json={"email": test_user_data["email"], "password": test_user_data["password"]}
    )
    return response.json()["access_token"]

def test_search_vehicles():
    """Testa búsqueda de vehículos"""
    response = client.get(
        "/api/v1/customer/search-vehicles",
        params={
            "start_date": "2024-01-01",
            "end_date": "2024-01-05",
            "trip_purpose": "turismo"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
