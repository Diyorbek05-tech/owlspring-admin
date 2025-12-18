import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Box,
  Group,
  Badge,
  ActionIcon,
  useMantineColorScheme,
  Loader,
  Alert,
  Button,
  Stack,
  TextInput,
  Table,
  Menu,
} from '@mantine/core';
import {
  IconX,
  IconCheck,
  IconSearch,
  IconDotsVertical,
  IconToggleLeft,
  IconToggleRight,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';

const Library = () => {
  const navigate = useNavigate();
  const { colorScheme } = useMantineColorScheme();
  const dark = colorScheme === 'dark';
  
  const [libraries, setLibraries] = useState([]);
  const [filteredLibraries, setFilteredLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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

  const fetchLibraries = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE}/libraries/libraries/`, {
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
        throw new Error('Kutubxonalarni yuklashda xatolik');
      }

      const data = await response.json();
      console.log('API Response:', data);
      const librariesData = Array.isArray(data) ? data : data.results || [];
      console.log('Libraries Data:', librariesData);
      setLibraries(librariesData);
      applyFiltersAndSort(librariesData, activeFilter, sortOrder, searchQuery);
    } catch (err) {
      console.error('Libraries fetch error:', err);
      setError(err.message);
      notifications.show({
        title: 'Xatolik!',
        message: err.message,
        color: 'red',
        icon: <IconX size={16} />,
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = (data, filter, sort, search) => {
    let filtered = [...data];

    if (filter === 'active') {
      filtered = filtered.filter(lib => lib.is_active === true);
    } else if (filter === 'inactive') {
      filtered = filtered.filter(lib => lib.is_active === false);
    } else if (filter === 'most_books') {
      filtered = filtered.filter(lib => (lib.books_count || lib.book_count || lib.total_books || 0) > 10);
    }

    if (search.trim() !== '') {
      filtered = filtered.filter(library =>
        library.name.toLowerCase().includes(search.toLowerCase()) ||
        library.address?.toLowerCase().includes(search.toLowerCase())
      );
    }

    filtered.sort((a, b) => {
      if (sort === 'asc') {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });

    setFilteredLibraries(filtered);
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
    applyFiltersAndSort(libraries, filter, sortOrder, searchQuery);
  };

  const handleSortChange = (sort) => {
    setSortOrder(sort);
    setCurrentPage(1);
    applyFiltersAndSort(libraries, activeFilter, sort, searchQuery);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    applyFiltersAndSort(libraries, activeFilter, sortOrder, query);
  };

  const handleActivate = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/libraries/library/activate/${id}/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_active: true }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Activate error response:', errorData);
        throw new Error('Kutubxonani faollashtrishda xatolik');
      }

      notifications.show({
        title: 'Muvaffaqiyatli!',
        message: 'Kutubxona faollashtirildi',
        color: 'green',
        icon: <IconCheck size={16} />,
      });

      await fetchLibraries();
    } catch (err) {
      console.error('Activate error:', err);
      notifications.show({
        title: 'Xatolik!',
        message: err.message,
        color: 'red',
        icon: <IconX size={16} />,
      });
    }
  };

  const handleDeactivate = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/libraries/library/deactivate/${id}/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_active: false }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Deactivate error response:', errorData);
        throw new Error('Kutubxonani nofaol qilishda xatolik');
      }

      notifications.show({
        title: 'Muvaffaqiyatli!',
        message: 'Kutubxona nofaol qilindi',
        color: 'green',
        icon: <IconCheck size={16} />,
      });

      await fetchLibraries();
    } catch (err) {
      console.error('Deactivate error:', err);
      notifications.show({
        title: 'Xatolik!',
        message: err.message,
        color: 'red',
        icon: <IconX size={16} />,
      });
    }
  };

  useEffect(() => {
    fetchLibraries();
  }, []);

  const totalPages = Math.ceil(filteredLibraries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLibraries = filteredLibraries.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  return (
    <Container size="xl" py="xl">
      <Box mb="xl">
        <Title
          order={1}
          style={{
            fontSize: 'clamp(28px, 5vw, 36px)',
            fontWeight: 700,
            color: dark ? '#fff' : '#1a1d2e',
            marginBottom: '32px',
          }}
        >
          Kutubxonalar
        </Title>

        <Group spacing="sm" mb="lg">
          <Button
            variant={activeFilter === 'all' ? 'filled' : 'light'}
            onClick={() => handleFilterChange('all')}
            size="md"
            style={{
              backgroundColor: activeFilter === 'all' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Barchasi
          </Button>
          <Button
            variant={activeFilter === 'active' ? 'filled' : 'light'}
            onClick={() => handleFilterChange('active')}
            size="md"
            style={{
              backgroundColor: activeFilter === 'active' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Faol
          </Button>
          <Button
            variant={activeFilter === 'inactive' ? 'filled' : 'light'}
            onClick={() => handleFilterChange('inactive')}
            size="md"
            style={{
              backgroundColor: activeFilter === 'inactive' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Nofaol
          </Button>
          <Button
            variant={activeFilter === 'most_books' ? 'filled' : 'light'}
            onClick={() => handleFilterChange('most_books')}
            size="md"
            style={{
              backgroundColor: activeFilter === 'most_books' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Ko'p kitoblar
          </Button>
          <Button
            variant={sortOrder === 'asc' ? 'filled' : 'light'}
            onClick={() => handleSortChange('asc')}
            size="md"
            style={{
              backgroundColor: sortOrder === 'asc' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            A-Z
          </Button>
          <Button
            variant={sortOrder === 'desc' ? 'filled' : 'light'}
            onClick={() => handleSortChange('desc')}
            size="md"
            style={{
              backgroundColor: sortOrder === 'desc' ? '#7c3aed' : 'transparent',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Z-A
          </Button>
        </Group>

        <TextInput
          placeholder="Qidirish..."
          icon={<IconSearch size={18} />}
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          size="md"
          style={{ maxWidth: '100%' }}
          styles={{
            input: {
              backgroundColor: dark ? '#1f2937' : '#f9fafb',
              borderColor: dark ? '#374151' : '#e5e7eb',
              borderRadius: '10px',
              paddingLeft: '40px',
              height: '48px',
              fontSize: '15px',
            }
          }}
        />
      </Box>

      {error && (
        <Alert
          icon={<IconX size={16} />}
          title="Xatolik!"
          color="red"
          mb="lg"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      <Box
        style={{
          backgroundColor: dark ? '#1f2937' : '#ffffff',
          borderRadius: '16px',
          overflow: 'hidden',
          border: `1px solid ${dark ? '#374151' : '#e5e7eb'}`,
          boxShadow: dark 
            ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
            : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Table
          highlightOnHover
          style={{
            backgroundColor: dark ? '#1f2937' : '#ffffff',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: dark ? '#111827' : '#f9fafb' }}>
              <th style={{ 
                padding: '20px 24px', 
                color: dark ? '#9ca3af' : '#6b7280',
                fontSize: '14px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Kutubxona
              </th>
              <th style={{ 
                padding: '20px 24px', 
                color: dark ? '#9ca3af' : '#6b7280',
                fontSize: '14px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Holat
              </th>
              <th style={{ 
                padding: '20px 24px', 
                color: dark ? '#9ca3af' : '#6b7280',
                fontSize: '14px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Manzil
              </th>
              <th style={{ 
                padding: '20px 24px', 
                color: dark ? '#9ca3af' : '#6b7280',
                fontSize: '14px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Jami kitoblar
              </th>
              <th style={{ 
                padding: '20px 24px', 
                color: dark ? '#9ca3af' : '#6b7280',
                fontSize: '14px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                width: '100px',
                textAlign: 'center'
              }}>
                Amallar
              </th>
            </tr>
          </thead>
          <tbody>
            {currentLibraries.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '48px' }}>
                  <Text color="dimmed" size="lg">Kutubxonalar topilmadi</Text>
                </td>
              </tr>
            ) : (
              currentLibraries.map((library) => (
                <tr
                  key={library.id}
                  style={{
                    cursor: 'pointer',
                    borderBottom: `1px solid ${dark ? '#374151' : '#e5e7eb'}`,
                    transition: 'background-color 0.2s',
                  }}
                  onClick={() => navigate(`/library/${library.id}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = dark ? '#374151' : '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <td style={{ padding: '20px 24px' }}>
                    <Text
                      weight={600}
                      size="md"
                      style={{ color: dark ? '#f3f4f6' : '#111827' }}
                    >
                      {library.name}
                    </Text>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <Badge
                      size="lg"
                      radius="md"
                      variant="filled"
                      style={{
                        backgroundColor: library.is_active ? '#10b981' : '#6b7280',
                        padding: '8px 16px',
                        fontSize: '13px',
                        fontWeight: 500,
                      }}
                    >
                      {library.is_active ? 'Faol' : 'Nofaol'}
                    </Badge>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <Text
                      size="sm"
                      style={{ color: dark ? '#9ca3af' : '#6b7280' }}
                    >
                      {library.address || 'Manzil ko\'rsatilmagan'}
                    </Text>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <Text
                      weight={600}
                      size="md"
                      style={{ color: dark ? '#f3f4f6' : '#111827' }}
                    >
                      {library.books_count || library.book_count || library.total_books || 0} ta
                    </Text>
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                    <Menu shadow="md" width={200}>
                      <Menu.Target>
                        <ActionIcon
                          size="lg"
                          variant="subtle"
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            borderRadius: '8px',
                          }}
                        >
                          <IconDotsVertical size={20} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        {library.is_active ? (
                          <Menu.Item
                            icon={<IconToggleLeft size={16} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeactivate(library.id);
                            }}
                          >
                            Nofaol qilish
                          </Menu.Item>
                        ) : (
                          <Menu.Item
                            icon={<IconToggleRight size={16} />}
                            color="green"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleActivate(library.id);
                            }}
                          >
                            Faol qilish
                          </Menu.Item>
                        )}
                      </Menu.Dropdown>
                    </Menu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </Box>

      {filteredLibraries.length > 0 && totalPages > 1 && (
        <Group position="center" mt="xl" spacing="xs">
          <Button
            variant="light"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
            style={{
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Orqaga
          </Button>
          
          {[...Array(totalPages)].map((_, index) => {
            const page = index + 1;
            if (
              page === 1 ||
              page === totalPages ||
              (page >= currentPage - 1 && page <= currentPage + 1)
            ) {
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? 'filled' : 'light'}
                  onClick={() => handlePageChange(page)}
                  style={{
                    backgroundColor: currentPage === page ? '#7c3aed' : 'transparent',
                    borderRadius: '8px',
                    fontWeight: 500,
                    minWidth: '40px',
                  }}
                >
                  {page}
                </Button>
              );
            } else if (page === currentPage - 2 || page === currentPage + 2) {
              return (
                <Text key={page} color="dimmed" size="sm">
                  ...
                </Text>
              );
            }
            return null;
          })}

          <Button
            variant="light"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            style={{
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            Oldinga
          </Button>

          <Text color="dimmed" size="sm" ml="md">
            {startIndex + 1}-{Math.min(endIndex, filteredLibraries.length)} / {filteredLibraries.length}
          </Text>
        </Group>
      )}
    </Container>
  );
};

export default Library;