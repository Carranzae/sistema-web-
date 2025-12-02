import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.auth import AuthService

client = TestClient(app)

@pytest.fixture
def test_user_data():
    return {
        "email": "test@example.com",
        "username": "testuser",
        "full_name": "Test User",
        "phone": "999999999",
        "password": "testpass123",
        "role": "customer"
    }

def test_register_user(test_user_data):
    """Testa registro de nuevo usuario"""
    response = client.post("/api/v1/auth/register", json=test_user_data)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user_data["email"]
    assert data["username"] == test_user_data["username"]

def test_login_user(test_user_data):
    """Testa login de usuario"""
    # Primero registrar
    client.post("/api/v1/auth/register", json=test_user_data)
    
    # Luego login
    login_data = {
        "email": test_user_data["email"],
        "password": test_user_data["password"]
    }
    response = client.post("/api/v1/auth/login", json=login_data)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_password_hashing():
    """Testa encriptación de contraseña"""
    password = "mysecretpass"
    hashed = AuthService.hash_password(password)
    assert hashed != password
    assert AuthService.verify_password(password, hashed)
    assert not AuthService.verify_password("wrongpass", hashed)
