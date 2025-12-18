import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Text, Button, Group, Loader, Center, Paper, useMantineColorScheme, Modal, TextInput } from '@mantine/core';
import { IconLogout, IconEdit } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import axios from 'axios';

const Profile = () => {
  const navigate = useNavigate();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          navigate('/login', { replace: true });
          return;
        }

        const response = await axios.get(
          'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/admin/profile/',
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            }
          }
        );

        console.log('API dan kelgan ma\'lumot:', response.data);
        setAdminUser(response.data);
        localStorage.setItem('adminUser', JSON.stringify(response.data));
      } catch (err) {
        console.error('Profile xatosi:', err);
        
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          notifications.show({
            title: 'Xatolik',
            message: 'Avtorizatsiya muddati tugagan',
            color: 'red'
          });
          navigate('/login', { replace: true });
          return;
        }
        
        const cachedUser = localStorage.getItem('adminUser');
        if (cachedUser) {
          try {
            const userData = JSON.parse(cachedUser);
            setAdminUser(userData);
            notifications.show({
              title: 'Ogohlantirish',
              message: 'Kesh ma\'lumotlari ko\'rsatilmoqda',
              color: 'yellow'
            });
          } catch (e) {
            notifications.show({
              title: 'Xatolik',
              message: 'Profil ma\'lumoti topilmadi',
              color: 'red'
            });
            setTimeout(() => navigate('/login', { replace: true }), 1500);
          }
        } else {
          notifications.show({
            title: 'Xatolik',
            message: 'Profil ma\'lumoti yuklanmadi',
            color: 'red'
          });
          setTimeout(() => navigate('/login', { replace: true }), 1500);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('refreshToken');
      
      notifications.show({
        title: 'Chiqildi',
        message: 'Tizimdan muvaffaqiyatli chiqdingiz',
        color: 'green'
      });
      
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 500);
    } catch (err) {
      notifications.show({
        title: 'Xatolik',
        message: 'Logout da xatolik yuz berdi',
        color: 'red'
      });
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleEditOpen = () => {
    setEditForm({
      name: adminUser.name || adminUser.first_name || '',
      phone: adminUser.phone || ''
    });
    setEditModalOpen(true);
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      console.log('Yuborilayotgan ma\'lumot:', editForm);
      
      const response = await axios.patch(
        'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/admin/profile/',
        editForm,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }
      );

      console.log('Yangilangan ma\'lumot:', response.data);
      
      const updatedProfile = await axios.get(
        'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/admin/profile/',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }
      );
      
      setAdminUser(updatedProfile.data);
      localStorage.setItem('adminUser', JSON.stringify(updatedProfile.data));
      
      notifications.show({
        title: 'Muvaffaqiyatli',
        message: 'Profil yangilandi',
        color: 'green'
      });
      
      setEditModalOpen(false);
      
      window.dispatchEvent(new Event('storage'));
    } catch (err) {
      console.error('Edit xatosi:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        notifications.show({
          title: 'Xatolik',
          message: 'Avtorizatsiya muddati tugagan',
          color: 'red'
        });
        navigate('/login', { replace: true });
      } else {
        const errorMessage = err.response?.data?.detail 
          || err.response?.data?.message 
          || err.response?.data?.error
          || 'Profilni yangilashda xatolik yuz berdi';
          
        notifications.show({
          title: 'Xatolik',
          message: errorMessage,
          color: 'red'
        });
      }
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <Box style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center'
      }}>
        <Center>
          <Loader size="lg" color="blue" />
        </Center>
      </Box>
    );
  }

  if (!adminUser) {
    return (
      <Container size="sm" py={40}>
        <Paper p={40} radius="md" withBorder>
          <Text mb={20}>Foydalanuvchi ma'lumoti topilmadi</Text>
          <Button onClick={() => navigate('/')}>
            Orqaga
          </Button>
        </Paper>
      </Container>
    );
  }

  const userName = adminUser.first_name || adminUser.name || 'Admin';
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <Box style={{ 
      minHeight: '100vh', 
      paddingTop: '60px', 
      paddingBottom: '60px' 
    }}>
      <Container size="lg">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '40px',
          paddingBottom: '40px',
          borderBottom: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`
        }}>
          <div style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '60px',
            fontWeight: 'bold',
            color: 'white',
            border: `4px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
            boxShadow: '0 4px 20px rgba(124, 58, 237, 0.3)'
          }}>
            {userInitial}
          </div>

          <Group gap="md">
            <Button
              style={{
                background: '#6D28D9',
                fontSize: '15px',
                fontWeight: 600,
                padding: '12px 24px',
                height: '44px',
                borderRadius: '8px',
                border: 'none',
                boxShadow: '0 2px 8px rgba(124, 58, 237, 0.3)',
                transition: 'all 0.3s ease'
              }}
              leftSection={<IconEdit size={18} />}
              onClick={handleEditOpen}
            >
              Tahrirlash
            </Button>
            <Button
              style={{
                background: '#ef4444',
                fontSize: '15px',
                fontWeight: 600,
                padding: '12px 24px',
                height: '44px',
                borderRadius: '8px',
                border: 'none',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                transition: 'all 0.3s ease'
              }}
              leftSection={<IconLogout size={18} />}
              onClick={handleLogout}
            >
              Chiqish
            </Button>
          </Group>
        </div>

        <div style={{ 
          display: 'grid',
          gap: '20px',
          maxWidth: '700px'
        }}>
          {/* Name */}
          {(adminUser.first_name || adminUser.name) && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '20px',
              padding: '20px',
              background: 'transparent',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              transition: 'all 0.3s ease',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(4px)';
              e.currentTarget.style.boxShadow = isDark 
                ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '10px',
                background: 'rgba(124, 58, 237, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <svg viewBox="64 64 896 896" focusable="false" data-icon="user" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M858.5 763.6a374 374 0 00-80.6-119.5 375.63 375.63 0 00-119.5-80.6c-.4-.2-.8-.3-1.2-.5C719.5 518 760 444.7 760 362c0-137-111-248-248-248S264 225 264 362c0 82.7 40.5 156 102.8 201.1-.4.2-.8.3-1.2.5-44.8 18.9-85 46-119.5 80.6a375.63 375.63 0 00-80.6 119.5A371.7 371.7 0 00136 901.8a8 8 0 008 8.2h60c4.4 0 7.9-3.5 8-7.8 2-77.2 33-149.5 87.8-204.3 56.7-56.7 132-87.9 212.2-87.9s155.5 31.2 212.2 87.9C779 752.7 810 825 812 902.2c.1 4.4 3.6 7.8 8 7.8h60a8 8 0 008-8.2c-1-47.8-10.9-94.3-29.5-138.2zM512 534c-45.9 0-89.1-17.9-121.6-50.4S340 407.9 340 362c0-45.9 17.9-89.1 50.4-121.6S466.1 190 512 190s89.1 17.9 121.6 50.4S684 316.1 684 362c0 45.9-17.9 89.1-50.4 121.6S557.9 534 512 534z"></path></svg>
              </div>
              <div style={{ flex: 1 }}>
                <Text size="sm" style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: '4px' }}>
                  Ism
                </Text>
                <Text size="lg" fw={600} style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>
                  {adminUser.first_name || adminUser.name}
                </Text>
              </div>
            </div>
          )}

          {adminUser.phone && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '20px',
              padding: '20px',
              background: 'transparent',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              transition: 'all 0.3s ease',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(4px)';
              e.currentTarget.style.boxShadow = isDark 
                ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '10px',
                background: 'rgba(124, 58, 237, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                <svg viewBox="64 64 896 896" focusable="false" data-icon="phone" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M877.1 238.7L770.6 132.3c-13-13-30.4-20.3-48.8-20.3s-35.8 7.2-48.8 20.3L558.3 246.8c-13 13-20.3 30.5-20.3 48.9 0 18.5 7.2 35.8 20.3 48.9l89.6 89.7a405.46 405.46 0 01-86.4 127.3c-36.7 36.9-79.6 66-127.2 86.6l-89.6-89.7c-13-13-30.4-20.3-48.8-20.3a68.2 68.2 0 00-48.8 20.3L132.3 673c-13 13-20.3 30.5-20.3 48.9 0 18.5 7.2 35.8 20.3 48.9l106.4 106.4c22.2 22.2 52.8 34.9 84.2 34.9 6.5 0 12.8-.5 19.2-1.6 132.4-21.8 263.8-92.3 369.9-198.3C818 606 888.4 474.6 910.4 342.1c6.3-37.6-6.3-76.3-33.3-103.4zm-37.6 91.5c-19.5 117.9-82.9 235.5-178.4 331s-213 158.9-330.9 178.4c-14.8 2.5-30-2.5-40.8-13.2L184.9 721.9 295.7 611l119.8 120 .9.9 21.6-8a481.29 481.29 0 00285.7-285.8l8-21.6-120.8-120.7 110.8-110.9 104.5 104.5c10.8 10.8 15.8 26 13.3 40.8z"></path></svg>
              </div>
              <div style={{ flex: 1 }}>
                <Text size="sm" style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: '4px' }}>
                  Telefon
                </Text>
                <Text size="lg" fw={600} style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>
                  {adminUser.phone}
                </Text>
              </div>
            </div>
          )}

          {adminUser.email && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '20px',
              padding: '20px',
              background: 'transparent',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              transition: 'all 0.3s ease',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(4px)';
              e.currentTarget.style.boxShadow = isDark 
                ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '10px',
                background: 'rgba(124, 58, 237, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                ✉️
              </div>
              <div style={{ flex: 1 }}>
                <Text size="sm" style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: '4px' }}>
                  Email
                </Text>
                <Text size="lg" fw={600} style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>
                  {adminUser.email}
                </Text>
              </div>
            </div>
          )}

          {adminUser.last_name && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '20px',
              padding: '20px',
              background: 'transparent',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              transition: 'all 0.3s ease',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(4px)';
              e.currentTarget.style.boxShadow = isDark 
                ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '10px',
                background: 'rgba(124, 58, 237, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                👨
              </div>
              <div style={{ flex: 1 }}>
                <Text size="sm" style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: '4px' }}>
                  Familiya
                </Text>
                <Text size="lg" fw={600} style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>
                  {adminUser.last_name}
                </Text>
              </div>
            </div>
          )}

          {adminUser.username && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '20px',
              padding: '20px',
              background: 'transparent',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              transition: 'all 0.3s ease',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(4px)';
              e.currentTarget.style.boxShadow = isDark 
                ? '0 4px 12px rgba(0, 0, 0, 0.3)' 
                : '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '10px',
                background: 'rgba(124, 58, 237, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px'
              }}>
                🔤
              </div>
              <div style={{ flex: 1 }}>
                <Text size="sm" style={{ color: isDark ? '#94a3b8' : '#64748b', marginBottom: '4px' }}>
                  Foydalanuvchi Nomi
                </Text>
                <Text size="lg" fw={600} style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>
                  {adminUser.username}
                </Text>
              </div>
            </div>
          )}
        </div>
      </Container>

      <Modal
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Profilni tahrirlash"
        size="md"
        centered
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <TextInput
            label="Ism"
            placeholder="Ismingizni kiriting"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          />
          <TextInput
            label="Telefon"
            placeholder="+998901234567"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />
          <Group justify="flex-end" mt="md">
            <Button
              variant="outline"
              onClick={() => setEditModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button
              onClick={handleEditSave}
              loading={editLoading}
              style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)',
              }}
            >
              Saqlash
            </Button>
          </Group>
        </div>
      </Modal>
    </Box>
  );
};

export default Profile;