import React, { useState, useEffect } from 'react';
import { Container, Box, Text, useMantineColorScheme, Button, Pagination, Loader, Center, Modal, TextInput, NumberInput, Group, Alert, ActionIcon, Stack, Tabs, Table } from '@mantine/core';
import { IconPlus, IconEdit, IconTrash, IconAlertCircle, IconSearch, IconHeart, IconHeartFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'https://org-ave-jimmy-learners.trycloudflare.com/api/v1';
const ITEMS_PER_PAGE = 10;

const Kitoblar = () => {
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePage, setActivePage] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('single');
  const [viewMode, setViewMode] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [multipleBooks, setMultipleBooks] = useState([
    { name: '', author: '', publisher: '', quantity_in_library: '' }
  ]);
  const [formData, setFormData] = useState({
    name: '',
    author: '',
    publisher: '',
    quantity_in_library: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    fetchBooks(token);
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    try {
      const saved = sessionStorage.getItem('bookFavorites');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Favorites yuklashda xatolik:', err);
    }
  };

  const saveFavorites = (newFavorites) => {
    setFavorites(newFavorites);
    try {
      sessionStorage.setItem('bookFavorites', JSON.stringify(newFavorites));
    } catch (err) {
      console.error('Favorites saqlashda xatolik:', err);
    }
  };

  const toggleFavorite = (bookId) => {
    if (favorites.includes(bookId)) {
      saveFavorites(favorites.filter(id => id !== bookId));
    } else {
      saveFavorites([...favorites, bookId]);
    }
  };

  const isFavorite = (bookId) => favorites.includes(bookId);

  const getHeaders = (token = null) => {
    const authToken = token || localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  const fetchBooks = async (token = null) => {
    try {
      setLoading(true);
      const authToken = token || localStorage.getItem('token');

      const response = await fetch(`${API_BASE}/books/books/`, {
        headers: getHeaders(authToken),
      });

      if (response.ok) {
        const data = await response.json();
        let booksData = Array.isArray(data) ? data : data.results || [];
        booksData = booksData.reverse();
        setBooks(booksData);
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        setError('Sessiyaniz tugildi. Qayta kiring');
        setBooks([]);
      } else {
        setError('Kitoblar yuklashda xatolik');
        setBooks([]);
      }
    } catch (err) {
      setError('Xatolik: ' + err.message);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (book = null) => {
    if (book) {
      setEditingId(book.id);
      setFormData({
        name: book.name || '',
        author: book.author || '',
        publisher: book.publisher || '',
        quantity_in_library: book.quantity_in_library || '',
      });
      setActiveTab('single');
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        author: '',
        publisher: '',
        quantity_in_library: '',
      });
      setActiveTab('single');
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setMultipleBooks([{ name: '', author: '', publisher: '', quantity_in_library: '' }]);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.author) {
      setError('Kitob nomi va muallifi talab qilinadi');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const method = editingId ? 'PUT' : 'POST';
      const url = editingId 
        ? `${API_BASE}/books/book/${editingId}/` 
        : `${API_BASE}/books/books/`;

      const payload = {
        name: formData.name.trim(),
        author: formData.author.trim(),
      };

      if (formData.publisher && formData.publisher.trim()) {
        payload.publisher = formData.publisher.trim();
      }

      if (formData.quantity_in_library && parseInt(formData.quantity_in_library) > 0) {
        payload.quantity_in_library = parseInt(formData.quantity_in_library);
      }

      const response = await fetch(url, {
        method,
        headers: getHeaders(token),
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        return;
      }

      if (response.ok || response.status === 201) {
        handleCloseModal();
        fetchBooks(token);
        setError(null);
      } else {
        const text = await response.text();
        try {
          const errData = JSON.parse(text);
          setError(errData.detail || 'Saqlashda xatolik yuz berdi');
        } catch {
          setError(`Xatolik (${response.status}): ${text}`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMultiple = async () => {
    const validBooks = multipleBooks.filter(b => b.name && b.author);
    
    if (validBooks.length === 0) {
      setError('Kamida bitta kitobning nomi va muallifi bo\'lishi kerak');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      for (const book of validBooks) {
        const payload = {
          name: book.name.trim(),
          author: book.author.trim(),
        };

        if (book.publisher && book.publisher.trim()) {
          payload.publisher = book.publisher.trim();
        }

        if (book.quantity_in_library && parseInt(book.quantity_in_library) > 0) {
          payload.quantity_in_library = parseInt(book.quantity_in_library);
        }

        const response = await fetch(`${API_BASE}/books/books/`, {
          method: 'POST',
          headers: getHeaders(token),
          body: JSON.stringify(payload),
        });

        if (!response.ok && response.status !== 201) {
          const text = await response.text();
          try {
            const errData = JSON.parse(text);
            setError(`Xatolik: ${errData.detail || JSON.stringify(errData)}`);
          } catch {
            setError(`Xatolik (${response.status}): ${text}`);
          }
          return;
        }
      }

      handleCloseModal();
      fetchBooks(token);
      setError(null);
    } catch (err) {
      setError('Saqlashda xatolik: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Ushbu kitobni o\'chirish rostmi?')) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        return;
      }

      const response = await fetch(`${API_BASE}/books/book/${id}/`, {
        method: 'DELETE',
        headers: getHeaders(token),
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        return;
      }

      if (response.ok || response.status === 204) {
        fetchBooks(token);
        setError(null);
      } else {
        const errData = await response.json();
        setError(errData.detail || 'O\'chirishda xatolik yuz berdi');
      }
    } catch (err) {
      setError('O\'chirishda xatolik yuz berdi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  let displayBooks = viewMode === 'favorites' 
    ? books.filter(book => isFavorite(book.id))
    : books;

  const filteredBooks = displayBooks.filter(book =>
    book.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  let sortedBooks = [...filteredBooks];
  if (sortBy === 'a-z') {
    sortedBooks.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'z-a') {
    sortedBooks.sort((a, b) => b.name.localeCompare(a.name));
  }

  const totalPages = Math.ceil(sortedBooks.length / ITEMS_PER_PAGE);
  const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentBooks = sortedBooks.slice(startIndex, endIndex);

  return (
    <Box py={20} bg={isDark ? '#141414' : 'gray.0'} style={{ minHeight: '100vh' }}>
      <Container size="xl">
        <Group gap="sm" mb={30} align="center" justify="space-between">
          <Group gap="xs">
            <Button 
              variant={viewMode === 'all' ? 'filled' : 'light'}
              onClick={() => {
                setViewMode('all');
                setActivePage(1);
              }}
              size="md"
              radius="md"
              color={viewMode === 'all' ? 'violet' : 'gray'}
            >
              Barcha kitoblar
            </Button>
            <Button 
              variant={viewMode === 'favorites' ? 'filled' : 'light'}
              onClick={() => {
                setViewMode('favorites');
                setActivePage(1);
              }}
              size="md"
              radius="md"
              color={viewMode === 'favorites' ? 'red' : 'gray'}
            >
              Sevimlilar
            </Button>
            <Button 
              variant={sortBy === 'a-z' ? 'filled' : 'light'}
              onClick={() => setSortBy('a-z')}
              size="md"
              radius="md"
            >
              A-Z
            </Button>
            <Button 
              variant={sortBy === 'z-a' ? 'filled' : 'light'}
              onClick={() => setSortBy('z-a')}
              size="md"
              radius="md"
            >
              Z-A
            </Button>
          </Group>

          <TextInput
            placeholder="Kitob nomi bo'yicha qidirish"
            leftSection={<IconSearch size={18} />}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.currentTarget.value);
              setActivePage(1);
            }}
            size="md"
            radius="md"
            style={{ width: '300px' }}
            styles={{
              input: {
                backgroundColor: isDark ? '#141414' : '#F1F3F5',
                border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                color: isDark ? '#F1F3F5' : '#000',
              }
            }}
          />
        </Group>

        {error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            mb="md"
            title="Xatolik"
            withCloseButton
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {loading ? (
          <Center style={{ minHeight: '400px' }}>
            <Loader size="lg" />
          </Center>
        ) : (
          <>
            {currentBooks.length > 0 ? (
              <>
                <div style={{ overflowX: 'auto', borderRadius: '8px' }}>
                  <Table 
                    striped 
                    highlightOnHover
                    styles={{
                      table: {
                        backgroundColor: isDark ? '#141414' : 'white',
                      },
                      thead: {
                        backgroundColor: isDark ? '#141414' : '#F1F3F5',
                      },
                      tr: {
                        borderColor: isDark ? '#2a2a2a' : '#F1F3F5',
                      },
                      th: {
                        color: isDark ? '#F1F3F5' : '#000',
                        fontWeight: 600,
                        backgroundColor: isDark ? '#141414' : '#F1F3F5',
                      },
                      td: {
                        color: isDark ? '#F1F3F5' : '#000',
                        paddingTop: '15px',
                        paddingBottom: '15px',
                        backgroundColor: isDark ? '#141414' : '#F1F3F5',
                      }
                    }}
                  >
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th style={{ width: '50px', textAlign: 'center' }}>❤️</Table.Th>
                        <Table.Th>Kitob nomi</Table.Th>
                        <Table.Th>Muallif</Table.Th>
                        <Table.Th>Nashriyot</Table.Th>
                        <Table.Th>Mavjud nusxalar</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {currentBooks.map((book) => (
                        <Table.Tr 
                          key={book.id}
                          onClick={() => navigate(`/books/${book.id}`)}
                          style={{ 
                            cursor: 'pointer',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = isDark ? '#1a1a1a' : '#F1F3F5';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = isDark ? '#141414' : '#F1F3F5';
                          }}
                        >
                          <Table.Td 
                            style={{ textAlign: 'center' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ActionIcon 
                              size="lg" 
                              color="red" 
                              variant="subtle"
                              onClick={() => toggleFavorite(book.id)}
                              title={isFavorite(book.id) ? 'Sevimlilardan o\'chirish' : 'Sevimlilarga qo\'shish'}
                              style={{ cursor: 'pointer' }}
                            >
                              {isFavorite(book.id) ? (
                                <IconHeartFilled size={20} />
                              ) : (
                                <IconHeart size={20} />
                              )}
                            </ActionIcon>
                          </Table.Td>
                          <Table.Td fw={500}>{book.name}</Table.Td>
                          <Table.Td>{book.author}</Table.Td>
                          <Table.Td>{book.publisher || '-'}</Table.Td>
                          <Table.Td>
                            {book.quantity_in_library ? (
                              <Text 
                                size="sm" 
                                c="teal" 
                                fw={600}
                              >
                                {book.quantity_in_library} nusxa
                              </Text>
                            ) : '-'}
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>

                {totalPages > 1 && (
                  <Center mt={30} mb={20}>
                    <Pagination
                      total={totalPages}
                      value={activePage}
                      onChange={setActivePage}
                      color="violet"
                      size="lg"
                      radius="md"
                    />
                  </Center>
                )}

                <Center mt={20}>
                  <Text size="sm" c="dimmed">
                    {startIndex + 1}-{Math.min(endIndex, sortedBooks.length)} dan {sortedBooks.length} ta kitob
                  </Text>
                </Center>
              </>
            ) : (
              <Center style={{ minHeight: '400px' }}>
                <Box style={{ textAlign: 'center' }}>
                  <Text size="xl" c="dimmed" mb="md">
                    {viewMode === 'favorites' ? ' Sevimli kitoblar yo\'q' : ' Kitoblar topilmadi'}
                  </Text>
                  {isAuthenticated && viewMode === 'all' && (
                    <Button onClick={() => handleOpenModal()} leftSection={<IconPlus size={18} />}>
                      Birinchi kitobni qo'shish
                    </Button>
                  )}
                </Box>
              </Center>
            )}
          </>
        )}
      </Container>

      <Modal
        opened={modalOpen}
        onClose={handleCloseModal}
        title={editingId ? 'Kitobni tahrirlash' : 'Kitob qo\'shish'}
        size="lg"
        centered
        styles={{
          content: {
            backgroundColor: isDark ? '#141414' : 'white',
          },
          header: {
            backgroundColor: isDark ? '#141414' : 'white',
          },
          title: {
            color: isDark ? '#F1F3F5' : '#000',
          }
        }}
      >
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Tab value="single">Bitta kitob</Tabs.Tab>
            <Tabs.Tab value="multiple">Bir nechta kitob</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="single" pt="md">
            <Stack gap="lg">
              <TextInput
                label="Kitob nomi *"
                placeholder="Kitob nomini kiritish"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
                size="md"
                required
                styles={{
                  input: {
                    backgroundColor: isDark ? '#141414' : '#F1F3F5',
                    border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                    color: isDark ? '#F1F3F5' : '#000',
                  },
                  label: {
                    color: isDark ? '#F1F3F5' : '#000',
                  }
                }}
              />

              <TextInput
                label="Muallif *"
                placeholder="Muallif nomini kiritish"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.currentTarget.value })}
                size="md"
                required
                styles={{
                  input: {
                    backgroundColor: isDark ? '#141414' : '#F1F3F5',
                    border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                    color: isDark ? '#F1F3F5' : '#000',
                  },
                  label: {
                    color: isDark ? '#F1F3F5' : '#000',
                  }
                }}
              />

              <TextInput
                label="Nashriyot"
                placeholder="Nashriyot nomini kiritish"
                value={formData.publisher}
                onChange={(e) => setFormData({ ...formData, publisher: e.currentTarget.value })}
                size="md"
                styles={{
                  input: {
                    backgroundColor: isDark ? '#141414' : '#F1F3F5',
                    border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                    color: isDark ? '#F1F3F5' : '#000',
                  },
                  label: {
                    color: isDark ? '#F1F3F5' : '#000',
                  }
                }}
              />

              <NumberInput
                label="Kutubxonada mavjud kitoblar soni"
                placeholder="0"
                value={formData.quantity_in_library}
                onChange={(val) => setFormData({ ...formData, quantity_in_library: val })}
                min={0}
                size="md"
                styles={{
                  input: {
                    backgroundColor: isDark ? '#141414' : '#F1F3F5',
                    border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                    color: isDark ? '#F1F3F5' : '#000',
                  },
                  label: {
                    color: isDark ? '#F1F3F5' : '#000',
                  }
                }}
              />

              <Group justify="flex-end" mt="xl">
                <Button variant="light" onClick={handleCloseModal} size="md">
                  Bekor qilish
                </Button>
                <Button onClick={handleSave} loading={loading} size="md">
                  {editingId ? 'Saqlash' : 'Qo\'shish'}
                </Button>
              </Group>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="multiple" pt="md">
            <Stack gap="lg" style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '8px' }}>
              {multipleBooks.map((book, idx) => (
                <Box key={idx} p="md" bg={isDark ? '#141414' : 'gray.1'} radius="md" style={{ border: isDark ? '1px solid #2a2a2a' : 'none' }}>
                  <Group justify="space-between" mb="md">
                    <Text fw={600} c={isDark ? '#F1F3F5' : '#000'}>Kitob {idx + 1}</Text>
                    {multipleBooks.length > 1 && (
                      <ActionIcon
                        color="red"
                        size="sm"
                        onClick={() => {
                          setMultipleBooks(multipleBooks.filter((_, i) => i !== idx));
                        }}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    )}
                  </Group>
                  <Stack gap="sm">
                    <TextInput
                      label="Kitob nomi *"
                      placeholder="Kitob nomini kiritish"
                      value={book.name}
                      onChange={(e) => {
                        const updated = [...multipleBooks];
                        updated[idx].name = e.currentTarget.value;
                        setMultipleBooks(updated);
                      }}
                      size="sm"
                      styles={{
                        input: {
                          backgroundColor: isDark ? '#141414' : '#F1F3F5',
                          border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                          color: isDark ? '#F1F3F5' : '#000',
                        },
                        label: {
                          color: isDark ? '#F1F3F5' : '#000',
                        }
                      }}
                    />

                    <TextInput
                      label="Muallif *"
                      placeholder="Muallif nomini kiritish"
                      value={book.author}
                      onChange={(e) => {
                        const updated = [...multipleBooks];
                        updated[idx].author = e.currentTarget.value;
                        setMultipleBooks(updated);
                      }}
                      size="sm"
                      styles={{
                        input: {
                          backgroundColor: isDark ? '#141414' : '#F1F3F5',
                          border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                          color: isDark ? '#F1F3F5' : '#000',
                        },
                        label: {
                          color: isDark ? '#F1F3F5' : '#000',
                        }
                      }}
                    />

                    <TextInput
                      label="Nashriyot"
                      placeholder="Nashriyot nomini kiritish"
                      value={book.publisher}
                      onChange={(e) => {
                        const updated = [...multipleBooks];
                        updated[idx].publisher = e.currentTarget.value;
                        setMultipleBooks(updated);
                      }}
                      size="sm"
                      styles={{
                        input: {
                          backgroundColor: isDark ? '#141414' : '#F1F3F5',
                          border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                          color: isDark ? '#F1F3F5' : '#000',
                        },
                        label: {
                          color: isDark ? '#F1F3F5' : '#000',
                        }
                      }}
                    />

                    <NumberInput
                      label="Soni"
                      placeholder="0"
                      value={book.quantity_in_library}
                      onChange={(val) => {
                        const updated = [...multipleBooks];
                        updated[idx].quantity_in_library = val;
                        setMultipleBooks(updated);
                      }}
                      min={0}
                      size="sm"
                      styles={{
                        input: {
                          backgroundColor: isDark ? '#141414' : '#F1F3F5',
                          border: `1px solid ${isDark ? '#2a2a2a' : '#e0e0e0'}`,
                          color: isDark ? '#F1F3F5' : '#000',
                        },
                        label: {
                          color: isDark ? '#F1F3F5' : '#000',
                        }
                      }}
                    />
                  </Stack>
                </Box>
              ))}

              <Button
                variant="light"
                onClick={() => {
                  setMultipleBooks([...multipleBooks, { name: '', author: '', publisher: '', quantity_in_library: '' }]);
                }}
                fullWidth
              >
                Yana qo'shish
              </Button>

              <Group justify="flex-end" mt="xl">
                <Button variant="light" onClick={handleCloseModal} size="md">
                  Bekor qilish
                </Button>
                <Button onClick={handleSaveMultiple} loading={loading} size="md">
                  Saqlash ({multipleBooks.filter(b => b.name && b.author).length})
                </Button>
              </Group>
            </Stack>
          </Tabs.Panel>
        </Tabs>
      </Modal>
    </Box>
  );
};

export default Kitoblar;