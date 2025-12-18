import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Box,
  Group,
  Badge,
  Button,
  useMantineColorScheme,
  Loader,
  Stack,
  Paper,
  Grid,
  Table,
  Modal,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconMapPin,
  IconPhone,
  IconBrandTelegram,
  IconBrandInstagram,
  IconInfoCircle,
  IconBook,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';

const LibraryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { colorScheme } = useMantineColorScheme();
  const dark = colorScheme === 'dark';
  
  const [library, setLibrary] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapModalOpened, setMapModalOpened] = useState(false);

  const API_BASE = 'https://org-ave-jimmy-learners.trycloudflare.com/api/v1';

  const getToken = () => {
    return localStorage.getItem('adminToken');
  };

  const getAuthHeaders = () => {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchLibraryDetail = async () => {
    try {
      setLoading(true);

      const token = getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE}/libraries/library/${id}/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('adminUser');
          navigate('/login');
          return;
        }
        throw new Error('Kutubxona ma\'lumotlarini yuklashda xatolik');
      }

      const data = await response.json();
      console.log('Library Detail:', data);
      
      if (data.results) {
        setLibrary(data.results.library || data.results);
        setBooks(data.results.books || []);
      } else {
        setLibrary(data);
        setBooks(data.books || []);
      }
    } catch (err) {
      console.error('Library detail fetch error:', err);
      notifications.show({
        title: 'Xatolik!',
        message: err.message,
        color: 'red',
      });
      navigate('/kutubxonalar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibraryDetail();
  }, [id]);

  if (loading) {
    return (
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 200px)',
        }}
      >
        <Stack align="center" spacing="md">
          <Loader size="lg" variant="dots" />
          <Text color="dimmed">Yuklanmoqda...</Text>
        </Stack>
      </Box>
    );
  }

  if (!library) {
    return (
      <Container size="xl" py="xl">
        <Text>Kutubxona topilmadi</Text>
      </Container>
    );
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        backgroundColor: dark ? '#0a0e1a' : '#F1F3F5',
        padding: '40px 0',
      }}
    >
      <Container size="xl">
        <Button
          leftIcon={<IconArrowLeft size={18} />}
          variant="subtle"
          onClick={() => navigate('/kutubxonalar')}
          mb="xl"
          size="md"
          style={{
            color: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            borderRadius: '8px',
          }}
        >
          Orqaga
        </Button>

        <Grid gutter="xl">
          <Grid.Col span={12} md={5}>
            <Stack spacing="lg">
              <Paper
                p="xl"
                radius="lg"
                style={{
                  backgroundColor: dark ? '#1a1f2e' : '#ffffff',
                  border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.2)' : '#e2e8f0'}`,
                }}
              >
                <Group spacing="sm" mb="md">
                  <IconBook size={28} style={{ color: '#8b5cf6' }} />
                  <Text
                    size="sm"
                    weight={600}
                    style={{ 
                      color: dark ? '#94a3b8' : '#64748b', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.5px' 
                    }}
                  >
                    Kutubxona haqida ma'lumot
                  </Text>
                </Group>

                <Box
                  p="lg"
                  mb="lg"
                  style={{
                    backgroundColor: dark ? '#0f1419' : '#f8fafc',
                    borderRadius: '12px',
                    border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                  }}
                >
                  <Group spacing="xs" mb="xs">
                    <Text size="sm" style={{ color: dark ? '#64748b' : '#64748b' }}>
                      Manzil:
                    </Text>
                  </Group>
                  <Text size="md" weight={500} style={{ color: dark ? '#e2e8f0' : '#1e293b' }}>
                    {library.address || 'Manzil ko\'rsatilmagan'}
                  </Text>
                </Box>

                <Box
                  p="lg"
                  style={{
                    backgroundColor: dark ? '#0f1419' : '#f8fafc',
                    borderRadius: '12px',
                    border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                  }}
                >
                  <Group spacing="xs" mb="xs">
                    <Text size="sm" style={{ color: dark ? '#64748b' : '#64748b' }}>
                      Telefon:
                    </Text>
                  </Group>
                  <Text size="md" weight={500} style={{ color: dark ? '#e2e8f0' : '#1e293b' }}>
                    {library.phone || '+998999999999'}
                  </Text>
                </Box>
              </Paper>

              <Paper
                p="xl"
                radius="lg"
                style={{
                  backgroundColor: dark ? '#1a1f2e' : '#ffffff',
                  border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.2)' : '#e2e8f0'}`,
                }}
              >
                <Group spacing="sm" mb="lg">
                  <IconInfoCircle size={28} style={{ color: '#8b5cf6' }} />
                  <Text
                    size="sm"
                    weight={600}
                    style={{ 
                      color: dark ? '#94a3b8' : '#64748b', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.5px' 
                    }}
                  >
                    Ijtimoiy tarmoqlar
                  </Text>
                </Group>

                <Stack spacing="md">
                  <Button
                    leftIcon={<IconBrandTelegram size={20} />}
                    variant="light"
                    fullWidth
                    size="lg"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      color: '#8b5cf6',
                      borderRadius: '12px',
                      height: '56px',
                    }}
                  >
                    Telegram
                  </Button>
                  <Button
                    leftIcon={<IconBrandInstagram size={20} />}
                    variant="light"
                    fullWidth
                    size="lg"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      color: '#8b5cf6',
                      borderRadius: '12px',
                      height: '56px',
                    }}
                  >
                    Instagram
                  </Button>
                </Stack>
              </Paper>
            </Stack>
          </Grid.Col>

          <Grid.Col span={12} md={7}>
            <Stack spacing="lg">
              <Paper
                p="xl"
                radius="lg"
                style={{
                  backgroundColor: dark ? '#1a1f2e' : '#ffffff',
                  border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.2)' : '#e2e8f0'}`,
                }}
              >
                <Group spacing="sm" mb="lg">
                  <IconMapPin size={28} style={{ color: '#8b5cf6' }} />
                  <Text
                    size="sm"
                    weight={600}
                    style={{ 
                      color: dark ? '#94a3b8' : '#64748b', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.5px' 
                    }}
                  >
                    Manzil
                  </Text>
                </Group>

                <Box
                  style={{
                    width: '100%',
                    height: '400px',
                    backgroundColor: dark ? '#0f1419' : '#f8fafc',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                  }}
                >
                  <iframe
                    src={`https://yandex.com/map-widget/v1/?ll=69.2401,41.2995&z=12&l=map&pt=${library.address ? encodeURIComponent(library.address) : '69.2401,41.2995'}`}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    allowFullScreen
                  />
                </Box>
              </Paper>

              <Paper
                p="xl"
                radius="lg"
                style={{
                  backgroundColor: dark ? '#1a1f2e' : '#ffffff',
                  border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.2)' : '#e2e8f0'}`,
                }}
              >
                <Group position="apart" mb="lg">
                  <Group spacing="sm">
                    <IconBook size={28} style={{ color: '#8b5cf6' }} />
                    <Box>
                      <Text
                        size="xl"
                        weight={700}
                        style={{ color: dark ? '#e2e8f0' : '#1e293b' }}
                      >
                        {books.length}
                      </Text>
                      <Text size="sm" style={{ color: dark ? '#64748b' : '#64748b' }}>
                        Jami kitoblar
                      </Text>
                    </Box>
                  </Group>
                </Group>
              </Paper>

              <Paper
                p="xl"
                radius="lg"
                style={{
                  backgroundColor: dark ? '#1a1f2e' : '#ffffff',
                  border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.2)' : '#e2e8f0'}`,
                }}
              >
                <Title
                  order={3}
                  mb="xl"
                  style={{
                    fontSize: '20px',
                    fontWeight: 600,
                    color: dark ? '#e2e8f0' : '#1e293b',
                  }}
                >
                  Kutubxonadagi kitoblar
                </Title>

                {books.length === 0 ? (
                  <Box
                    py="xl"
                    style={{
                      textAlign: 'center',
                      backgroundColor: dark ? '#0f1419' : '#f8fafc',
                      borderRadius: '12px',
                      padding: '48px',
                    }}
                  >
                    <Text color="dimmed" size="lg">
                      Bu kutubxonada kitoblar topilmadi
                    </Text>
                  </Box>
                ) : (
                  <Box
                    style={{
                      backgroundColor: dark ? '#0f1419' : '#f8fafc',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      border: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                    }}
                  >
                    <Table
                      highlightOnHover
                      style={{
                        backgroundColor: 'transparent',
                      }}
                    >
                      <thead>
                        <tr style={{ backgroundColor: dark ? 'rgba(139, 92, 246, 0.05)' : 'rgba(139, 92, 246, 0.03)' }}>
                          <th style={{ 
                            padding: '16px 20px', 
                            color: dark ? '#94a3b8' : '#64748b',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                          }}>
                            Kitob nomi
                          </th>
                          <th style={{ 
                            padding: '16px 20px', 
                            color: dark ? '#94a3b8' : '#64748b',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                          }}>
                            Muallif
                          </th>
                          <th style={{ 
                            padding: '16px 20px', 
                            color: dark ? '#94a3b8' : '#64748b',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                          }}>
                            Nashriyot
                          </th>
                          <th style={{ 
                            padding: '16px 20px', 
                            color: dark ? '#94a3b8' : '#64748b',
                            fontSize: '13px',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            borderBottom: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                            textAlign: 'right',
                          }}>
                            Soni
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((book, index) => (
                          <tr
                            key={book.id || index}
                            style={{
                              cursor: 'pointer',
                              borderBottom: `1px solid ${dark ? 'rgba(139, 92, 246, 0.1)' : '#e2e8f0'}`,
                              transition: 'background-color 0.2s',
                            }}
                            onClick={() => navigate(`/book/${book.id}`)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = dark ? 'rgba(139, 92, 246, 0.05)' : 'rgba(139, 92, 246, 0.03)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <td style={{ padding: '16px 20px', width: '30%' }}>
                              <Text
                                size="sm"
                                weight={600}
                                style={{ color: '#8b5cf6' }}
                              >
                                {book.name || 'Noma\'lum'}
                              </Text>
                            </td>
                            <td style={{ padding: '16px 20px', width: '25%' }}>
                              <Text size="sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                                {book.author || 'Noma\'lum'}
                              </Text>
                            </td>
                            <td style={{ padding: '16px 20px', width: '30%' }}>
                              <Text size="sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                                {book.publisher || 'Noma\'lum'}
                              </Text>
                            </td>
                            <td style={{ padding: '16px 20px', textAlign: 'right', width: '15%' }}>
                              <Text size="sm" weight={600} style={{ color: dark ? '#e2e8f0' : '#1e293b' }}>
                                {book.quantity_in_library || book.quantity || 0} ta
                              </Text>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Box>
                )}
              </Paper>
            </Stack>
          </Grid.Col>
        </Grid>
      </Container>
    </Box>
  );
};

export default LibraryDetail;