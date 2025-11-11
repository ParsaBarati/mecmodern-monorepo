import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import styled from "styled-components";
import ElevatorInquiryForm from "./components/ElevatorInquiryForm";
import InquiriesPage from "./pages/InquiriesPage";
import { GlobalStyle } from "./styles/GlobalStyle";
import "./fonts.css";

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  font-family: "Yekan Bakh", "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  position: relative;
  overflow: visible;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="75" cy="75" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="50" cy="10" r="0.5" fill="rgba(255,255,255,0.05)"/><circle cx="10" cy="60" r="0.5" fill="rgba(255,255,255,0.05)"/><circle cx="90" cy="40" r="0.5" fill="rgba(255,255,255,0.05)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
    opacity: 0.3;
    pointer-events: none;
  }
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: 3rem;
  color: white;
  position: relative;
  z-index: 1;
`;

const LogoutButton = styled.button`
  position: absolute;
  top: 0;
  left: 0;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(240, 248, 255, 0.95) 100%
  );
  color: #667eea;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  z-index: 10;
  backdrop-filter: blur(10px);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 1) 0%,
      rgba(240, 248, 255, 1) 100%
    );
    border-color: rgba(255, 255, 255, 0.5);
    color: #764ba2;
  }

  &:active {
    transform: translateY(0);
  }
`;

const Title = styled.h1`
  font-size: 3rem;
  margin-bottom: 1rem;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, #f0f8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  font-size: 1.3rem;
  opacity: 0.95;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  font-weight: 500;
  max-width: 600px;
  margin: 0 auto;
  text-align: center !important;
  line-height: 1.6;
`;

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  background: white;
  border-radius: 24px;
  box-shadow: 0 32px 64px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  position: relative;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Check if user is logged in
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("userToken");
      const userData = localStorage.getItem("userData");
      setIsLoggedIn(!!token && !!userData);
    };

    // Check initially
    checkLoginStatus();

    // Check on storage change (for cross-tab sync)
    window.addEventListener("storage", checkLoginStatus);

    return () => {
      window.removeEventListener("storage", checkLoginStatus);
    };
  }, []);

  const handleLogout = () => {
    if (
      window.confirm(
        "آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟"
      )
    ) {
      // Clear localStorage
      localStorage.removeItem("userToken");
      localStorage.removeItem("userData");

      // Update state
      setIsLoggedIn(false);

      console.log("✅ User logged out successfully");

      // Redirect to home
      window.location.href = "/";
    }
  };

  if (isLoading) {
    return (
      <AppContainer>
        <GlobalStyle />
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            color: "white",
            fontSize: "1.5rem",
          }}
        >
          در حال بارگذاری...
        </div>
      </AppContainer>
    );
  }

  return (
    <Router>
      <AppContainer>
        <GlobalStyle />
        <Header>
          {isLoggedIn && (
            <LogoutButton onClick={handleLogout}>
              <span>🚪</span>
              خروج از حساب
            </LogoutButton>
          )}
          <Title>استعلام قیمت آسانسور</Title>
          <Subtitle></Subtitle>
        </Header>
        <MainContent>
          <Routes>
            <Route path="/" element={<InquiriesPage />} />
            <Route path="/inquiry/new" element={<ElevatorInquiryForm />} />
          </Routes>
        </MainContent>
      </AppContainer>
    </Router>
  );
}

export default App;
