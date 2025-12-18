import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Container,
  Stack,
  Box,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPhone, IconLock, IconCheck, IconX } from '@tabler/icons-react';
import axios from 'axios';
import logo from '../assets/logo.png';

const Login = () => {
  const [formData, setFormData] = useState({
    phone: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setFormData({
      ...formData,
      [field]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const loginResponse = await axios.post(
        'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/login/',
        {
          phone: formData.phone,
          password: formData.password
        },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const data = loginResponse.data;

      if (data.access || data.access_token || data.token) {
        const token = data.access || data.access_token || data.token;
        
        localStorage.setItem('token', token);
        localStorage.setItem('adminToken', token);
        
        if (data.refresh) {
          localStorage.setItem('refreshToken', data.refresh);
        }
        
        if (data.user) {
          localStorage.setItem('adminUser', JSON.stringify(data.user));
        }

        try {
          const profileResponse = await axios.get(
            'https://org-ave-jimmy-learners.trycloudflare.com/api/v1/auth/admin/profile/',
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );

          const userData = profileResponse.data;
          
          if (!data.user && userData) {
            localStorage.setItem('adminUser', JSON.stringify(userData));
          }
          
          console.log('User data saved:', userData);

        } catch (profileError) {
          console.error('Profile fetch error:', profileError);
          
          if (!data.user) {
            localStorage.setItem('adminUser', JSON.stringify({
              phone: formData.phone,
              name: formData.phone
            }));
          }
        }

        window.dispatchEvent(new Event('storage'));
        
        notifications.show({
          title: 'Muvaffaqiyatli!',
          message: 'Tizimga muvaffaqiyatli kirdingiz',
          color: 'green',
          icon: <IconCheck size={16} />,
        });
        
        setTimeout(() => {
          navigate('/profile', { replace: true });
        }, 1000);
        
      } else {
        notifications.show({
          title: 'Xatolik!',
          message: 'Token topilmadi',
          color: 'red',
          icon: <IconX size={16} />,
        });
      }
    } catch (err) {
      console.error('Login error:', err);
      
      let errorMessage = 'Xatolik yuz berdi';
      
      if (err.response) {
        errorMessage = err.response.data?.detail 
          || err.response.data?.message 
          || err.response.data?.error
          || 'Login yoki parol noto\'g\'ri';
      } else if (err.request) {
        errorMessage = 'Server bilan bog\'lanishda xatolik. Internetni tekshiring.';
      } else if (err.message.includes('Failed to fetch')) {
        errorMessage = 'Server bilan bog\'lanishda xatolik. Internetni tekshiring.';
      } else {
        errorMessage = err.message;
      }
      
      notifications.show({
        title: 'Xatolik!',
        message: errorMessage,
        color: 'red',
        icon: <IconX size={16} />,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #000 0%, #030712 100%)',
        padding: '20px'
      }}
    >
      <Box
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRight: '2px solid #334155'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '60px',
            marginBottom: '20px'
          }}>
            <img src={logo} alt="Logo" style={{ maxWidth: '400px' }} />
          </div>
        </div>
      </Box>

      <Box
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Container size={380}>
          <div style={{ color: '#fff', textAlign: 'center', marginBottom: '40px' }}>
            <Title order={1} style={{ fontSize: '32px', color: '#fff', marginBottom: '10px' }}>
              Welcome
            </Title>
            <Text size="sm" style={{ color: '#cbd5e1' }}>
              Tizimga kirish uchun telefon va parolni kiriting
            </Text>
          </div>

          <form onSubmit={handleSubmit}>
            <Stack spacing="md">
              <TextInput
                placeholder="Telefon raqam"
                leftSection={<IconPhone size={16} />}
                value={formData.phone}
                onChange={handleChange('phone')}
                required
                disabled={loading}
                size="md"
                styles={{
                  input: {
                    backgroundColor: '#ffffff',
                    border: 'none',
                    color: '#000'
                  }
                }}
              />

              <PasswordInput
                placeholder="Parol"
                leftSection={<IconLock size={16} />}
                value={formData.password}
                onChange={handleChange('password')}
                required
                disabled={loading}
                size="md"
                styles={{
                  input: {
                    backgroundColor: '#ffffff',
                    border: 'none',
                    color: '#000'
                  }
                }}
              />

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={loading}
                style={{
                  background: '#f97316',
                  marginTop: '10px',
                  fontSize: '16px',
                  fontWeight: 600
                }}
              >
                Kirish
              </Button>
            </Stack>
          </form>

          <div style={{
            textAlign: 'center',
            marginTop: '20px',
            color: '#cbd5e1'
          }}>
            <Text size="sm">
              Parolni unutdingizmi? <a href="#" style={{ color: '#f97316', textDecoration: 'none' }}>Tiklash</a>
            </Text>
          </div>
        </Container>
      </Box>
    </Box>
  );
};

export default Login;