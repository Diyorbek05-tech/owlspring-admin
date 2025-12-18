import React, { useState, useEffect } from "react";
import { Group, Button, Box, useMantineColorScheme, useMantineTheme, Burger, Drawer, Stack, Divider } from "@mantine/core";
import { NavLink, useNavigate } from 'react-router-dom';
import { IconLogout } from '@tabler/icons-react';
import axios from 'axios';

const Header = ({ setIsAuth }) => {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const isDark = colorScheme === 'dark';
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [opened, setOpened] = useState(false);
  const [screenSize, setScreenSize] = useState('mobile');
  const [adminName, setAdminName] = useState('Admin');
  const [profileData, setProfileData] = useState(null);

  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/admin/profile/',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data) {
        setProfileData(response.data);
        const name = response.data.first_name || response.data.name || response.data.username || 'Admin';
        setAdminName(name);
        localStorage.setItem('adminUser', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Error fetching admin profile:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    
    if (token) {
      fetchAdminProfile();
    } else {
      const adminUser = localStorage.getItem('adminUser');
      if (adminUser) {
        try {
          const user = JSON.parse(adminUser);
          setAdminName(user.first_name || user.name || 'Admin');
        } catch (e) {
          setAdminName('Admin');
        }
      }
    }

    const handleStorageChange = () => {
      const newToken = localStorage.getItem('token');
      setIsAuthenticated(!!newToken);
      
      if (newToken) {
        fetchAdminProfile();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setScreenSize('mobile');
      } else if (window.innerWidth < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('refreshToken');
    setIsAuthenticated(false);
    setAdminName('Admin');
    setProfileData(null);
    if (setIsAuth) {
      setIsAuth(false);
    }
    navigate('/login');
    setOpened(false);
  };

  const navLinks = [
    { 
      to: '/kutubxonalar', 
      label: 'Kutubxonalar', 
      icon: <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><rect width="8" height="18" x="3" y="3" rx="1"></rect><path d="M7 3v18"></path><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"></path></svg> 
    },
    { 
      to: '/kitoblar', 
      label: 'Kitoblar', 
      icon: <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path></svg> 
    },
    { 
      to: '/kutubxona-ochish', 
      label: 'Kutubxona ochish', 
      icon: <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z"></path></svg> 
    }
  ];

  const isMobile = screenSize === 'mobile';
  const isTablet = screenSize === 'tablet';

  return (
    <>
      <Box
        component="header"
        style={{
          minHeight: "70px",
          padding: isMobile ? "0 16px" : isTablet ? "0 24px" : "0 48px",
          borderBottom: `1px solid ${isDark ? '#334155' : '#e0e0e0'}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transition: "0.3s",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          boxShadow: theme.shadows.sm,
          width: "100%",
          boxSizing: "border-box",
          background: isDark ? '#000' : '#ffffff'
        }}
      >
        {/* Logo */}
        <NavLink to="/" style={{ textDecoration: 'none' }}>
          <Group gap="sm">
            <span style={{ 
              fontSize: isMobile ? 20 : 24, 
              fontWeight: 700, 
              color: isDark ? "#fff" : "#000",
              whiteSpace: 'nowrap'
            }}>
              Owlspring Admin
            </span>
          </Group>
        </NavLink>

        {!isMobile && (
          <Group gap={isTablet ? "md" : "lg"} style={{ flex: 1, justifyContent: 'center' }}>
            {navLinks.map((link) => (
              <NavLink 
                key={link.to}
                to={link.to} 
                style={{ textDecoration: 'none' }}
              >
                {({ isActive }) => (
                  <Button 
                    variant="subtle"
                    color={isActive ? "blue" : "gray"}
                    size={isTablet ? "xs" : "sm"}
                    leftSection={<span>{link.icon}</span>}
                  >
                    {link.label}
                  </Button>
                )}
              </NavLink>
            ))}
          </Group>
        )}

        {!isMobile && (
          <Group gap={isTablet ? "xs" : "md"}>
            <button
              onClick={() => toggleColorScheme()}
              style={{
                width: isTablet ? 40 : 50,
                height: isTablet ? 24 : 26,
                borderRadius: 13,
                border: "none",
                backgroundColor: isDark ? "#373a40" : "#e9ecef",
                position: "relative",
                cursor: "pointer",
                transition: "0.3s"
              }}
            >
              <div
                style={{
                  width: isTablet ? 18 : 20,
                  height: isTablet ? 18 : 20,
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                  position: "absolute",
                  top: 2,
                  left: isDark ? (isTablet ? 18 : 27) : 3,
                  transition: "0.3s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: isTablet ? 11 : 13
                }}
              >
                {isDark ? "🌙" : "☀️"}
              </div>
            </button>

            {isAuthenticated && (
              <Group gap={isTablet ? "xs" : "sm"}>
                <div 
                  onClick={() => navigate('/profile')}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    paddingRight: isTablet ? '8px' : '12px',
                    borderRight: `1px solid ${isDark ? '#334155' : '#cbd5e1'}`,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {adminName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{
                      fontSize: isTablet ? '12px' : '14px',
                      fontWeight: 600,
                      color: isDark ? '#e2e8f0' : '#030712'
                    }}>
                      {adminName}
                    </div>
                  </div>
                </div>
              </Group>
            )}
          </Group>
        )}

        {isMobile && (
          <Group gap="xs">
            <button
              onClick={() => toggleColorScheme()}
              style={{
                width: 40,
                height: 24,
                borderRadius: 12,
                border: "none",
                backgroundColor: isDark ? "#373a40" : "#e9ecef",
                position: "relative",
                cursor: "pointer",
                transition: "0.3s"
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                  position: "absolute",
                  top: 3,
                  left: isDark ? 21 : 3,
                  transition: "0.3s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11
                }}
              >
                {isDark ? "🌙" : "☀️"}
              </div>
            </button>
            <Burger
              opened={opened}
              onClick={() => setOpened(!opened)}
              size="sm"
              color={isDark ? "white" : "black"}
            />
          </Group>
        )}
      </Box>

      {isMobile && (
        <Drawer
          opened={opened}
          onClose={() => setOpened(false)}
          title="Menu"
          position="right"
          padding="md"
          size="xs"
        >
          <Stack gap="md" style={{ marginTop: "12px" }}>
            {navLinks.map((link) => (
              <NavLink 
                key={link.to}
                to={link.to} 
                style={{ textDecoration: 'none' }}
                onClick={() => setOpened(false)}
              >
                {({ isActive }) => (
                  <Button 
                    variant="subtle"
                    color={isActive ? "blue" : "gray"}
                    fullWidth
                    leftSection={<span>{link.icon}</span>}
                    style={{
                      borderBottom: isActive ? "2px solid #1971c2" : "none",
                      paddingBottom: isActive ? "10px" : "12px"
                    }}
                  >
                    {link.label}
                  </Button>
                )}
              </NavLink>
            ))}

            <Divider />

            {isAuthenticated && (
              <Stack gap="sm">
                <div 
                  onClick={() => {
                    navigate('/profile');
                    setOpened(false);
                  }}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: isDark ? '#1e293b' : '#f8fafc',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: '0.3s'
                  }}
                >
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: isDark ? '#e2e8f0' : '#030712'
                  }}>
                    {adminName}
                  </div>
                </div>
              </Stack>
            )}
          </Stack>
        </Drawer>
      )}
    </>
  );
};

export default Header;