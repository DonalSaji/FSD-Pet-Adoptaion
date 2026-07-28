import React, { useState, useEffect } from 'react';
import './App.css';
import {
  getAnimals,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  submitAdoption,
  getMatches,
  createMatch
} from './api/petApi';

function App() {
  // State for form inputs
  const [category, setCategory] = useState('');
  const [breed, setBreed] = useState('');
  const [petId, setPetId] = useState('');
  const [adoptionStatus, setAdoptionStatus] = useState('open');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // State for submitted data and display
  const [submittedData, setSubmittedData] = useState(null);
  const [showCard, setShowCard] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('adoption');

  // State for animal form
  const [animalName, setAnimalName] = useState('');
  const [animalCategory, setAnimalCategory] = useState('');
  const [animalBreed, setAnimalBreed] = useState('');
  const [animalAge, setAnimalAge] = useState('');
  const [animalGender, setAnimalGender] = useState('male');
  const [animalDescription, setAnimalDescription] = useState('');
  const [animalImage, setAnimalImage] = useState('');

  // State for animals fetched from the backend/database
  const [allAnimals, setAllAnimals] = useState([]); // every animal, any status (for View Animals tab)
  const [availableAnimals, setAvailableAnimals] = useState([]); // status === 'available' only
  const [filteredAnimals, setFilteredAnimals] = useState([]); // available animals, filtered by category
  const [viewFilteredAnimals, setViewFilteredAnimals] = useState([]); // all animals, filtered by status (View tab)
  const [showAnimalList, setShowAnimalList] = useState(false);
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(false);

  // Tinder-like matching states
  const [currentAnimalIndex, setCurrentAnimalIndex] = useState(0);
  const [matchedAnimals, setMatchedAnimals] = useState([]);
  const [rejectedAnimals, setRejectedAnimals] = useState([]);
  const [isSwiping, setIsSwiping] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(null);
  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(null);

  // API success/error banner
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }

  // Edit-animal modal state
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4500);
  };

  // Load animals and matches from the database (via the Express API) on mount
  useEffect(() => {
    loadAnimalsFromDatabase();
    loadMatchesFromDatabase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch all animals from the backend, then derive the "available" subset
  // that the adoption-selection and swipe tabs rely on.
  const loadAnimalsFromDatabase = async () => {
    setIsLoadingAnimals(true);
    try {
      const res = await getAnimals();
      const animals = res.data;
      setAllAnimals(animals);
      setViewFilteredAnimals(animals);
      const available = animals.filter((a) => a.status === 'available');
      setAvailableAnimals(available);
      setFilteredAnimals(available);
    } catch (err) {
      showNotice('error', 'Could not load animals from the server. Is the backend running?');
    } finally {
      setIsLoadingAnimals(false);
    }
  };

  // Fetch matches from the backend
  const loadMatchesFromDatabase = async () => {
    try {
      const res = await getMatches();
      setMatchedAnimals(res.data);
    } catch (err) {
      showNotice('error', 'Could not load matches from the server.');
    }
  };

  // Filter animals by category (adoption-selection list)
  const filterAnimalsByCategory = (category) => {
    if (category) {
      const filtered = availableAnimals.filter(
        (animal) => animal.category === category && animal.status === 'available'
      );
      setFilteredAnimals(filtered);
    } else {
      setFilteredAnimals(availableAnimals.filter((animal) => animal.status === 'available'));
    }
  };

  // Filter animals by status (View Animals tab)
  const filterAnimalsByStatus = (status) => {
    if (status) {
      setViewFilteredAnimals(allAnimals.filter((a) => a.status === status));
    } else {
      setViewFilteredAnimals(allAnimals);
    }
  };

  // Handle animal selection from the list
  const selectAnimalForAdoption = (animal) => {
    populateAdoptionForm(animal);
    setShowAnimalList(false);
    setActiveTab('adoption');
  };

  // Handle adoption-form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = {
      category,
      breed,
      petId,
      adoptionStatus,
      description,
      ownerName,
      phone,
      email,
      address
    };

    try {
      const res = await submitAdoption(formData);
      setSubmittedData(res.data);
      setShowCard(true);
      showNotice('success', res.message || 'Adoption application submitted successfully.');
      await updateAnimalStatus(petId, 'adopted');
    } catch (err) {
      const serverMsg =
        err.response?.data?.errors?.join(' ') ||
        err.response?.data?.message ||
        'Failed to submit adoption application.';
      showNotice('error', serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Add Animal submission
  const handleAddAnimal = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const animalData = {
      id: `PET-${Date.now()}`,
      name: animalName,
      category: animalCategory,
      breed: animalBreed,
      age: animalAge,
      gender: animalGender,
      description: animalDescription,
      image: animalImage || getDefaultEmoji(animalCategory),
      status: 'available'
    };

    try {
      const res = await createAnimal(animalData);
      await loadAnimalsFromDatabase();

      setAnimalName('');
      setAnimalCategory('');
      setAnimalBreed('');
      setAnimalAge('');
      setAnimalGender('male');
      setAnimalDescription('');
      setAnimalImage('');

      showNotice('success', res.message || `${res.data.name} has been added successfully!`);
      setActiveTab('adoption');
      populateAdoptionForm(res.data);
    } catch (err) {
      const serverMsg =
        err.response?.data?.errors?.join(' ') || err.response?.data?.message || 'Failed to add animal.';
      showNotice('error', serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Populate adoption form with animal data
  const populateAdoptionForm = (animalData) => {
    setCategory(animalData.category);
    setBreed(animalData.breed);
    setPetId(animalData.id);
    setDescription(animalData.description);
    setAdoptionStatus('pending');
  };

  // Update an animal's status via the API (e.g. available -> pending -> adopted)
  const updateAnimalStatus = async (petId, status) => {
    try {
      await updateAnimal(petId, { status });
      await loadAnimalsFromDatabase();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update animal status.');
    }
  };

  // ---------- Edit Animal (Update) ----------
  const openEditModal = (animal) => {
    setEditingAnimal(animal);
    setEditForm({
      name: animal.name,
      category: animal.category,
      breed: animal.breed,
      age: animal.age,
      gender: animal.gender,
      description: animal.description || '',
      image: animal.image || '',
      status: animal.status
    });
  };

  const closeEditModal = () => {
    setEditingAnimal(null);
    setEditForm(null);
  };

  const handleEditFieldChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingAnimal || !editForm) return;

    if (!editForm.name.trim() || !editForm.category || !editForm.breed.trim() || !editForm.age.trim()) {
      showNotice('error', 'Name, category, breed, and age are required.');
      return;
    }

    setIsSavingEdit(true);
    try {
      const res = await updateAnimal(editingAnimal.id, editForm);
      showNotice('success', res.message || 'Animal updated successfully.');
      await loadAnimalsFromDatabase();
      closeEditModal();
    } catch (err) {
      const serverMsg =
        err.response?.data?.errors?.join(' ') || err.response?.data?.message || 'Failed to update animal.';
      showNotice('error', serverMsg);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // ---------- Delete Animal ----------
  const handleDeleteAnimal = async (animal) => {
    if (!window.confirm(`Remove ${animal.name} from the database? This cannot be undone.`)) return;
    try {
      const res = await deleteAnimal(animal.id);
      showNotice('success', res.message || `${animal.name} was removed.`);
      await loadAnimalsFromDatabase();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete animal.');
    }
  };

  // Get default emoji based on category
  const getDefaultEmoji = (category) => {
    const emojis = {
      Dog: '🐕',
      Cat: '🐈',
      Bird: '🐦',
      Rabbit: '🐰',
      Fish: '🐠',
      Other: '🦔'
    };
    return emojis[category] || '🐾';
  };

  // Tinder-like swipe functions
  const handleSwipe = async (direction, animal) => {
    if (isSwiping) return;
    setIsSwiping(true);
    setSwipeDirection(direction);

    setTimeout(async () => {
      if (direction === 'match') {
        try {
          const res = await createMatch({
            animalId: animal.id,
            name: animal.name,
            category: animal.category,
            breed: animal.breed,
            age: animal.age,
            gender: animal.gender,
            description: animal.description,
            image: animal.image
          });
          setMatchedAnimals((prev) => [...prev, res.data]);
          setCurrentMatch(animal);
          setShowMatchPopup(true);
          await updateAnimalStatus(animal.id, 'pending');
        } catch (err) {
          showNotice('error', err.response?.data?.message || 'Failed to save match.');
        }
      } else {
        setRejectedAnimals((prev) => [...prev, animal]);
      }

      setCurrentAnimalIndex((prev) => prev + 1);
      setSwipeDirection(null);
      setIsSwiping(false);
    }, 500);
  };

  // Handle match confirmation
  const handleMatchConfirm = () => {
    setShowMatchPopup(false);
    if (currentMatch) {
      populateAdoptionForm(currentMatch);
      setActiveTab('adoption');
      showNotice('success', `You matched with ${currentMatch.name}! Fill out the adoption form to complete the process.`);
    }
  };

  // Reset swipe session
  const resetSwipeSession = () => {
    setCurrentAnimalIndex(0);
    setRejectedAnimals([]);
    loadAnimalsFromDatabase();
  };

  // Get current animal for swiping
  const getCurrentAnimal = () => {
    const available = availableAnimals.filter(
      (animal) =>
        !matchedAnimals.some((m) => m.animalId === animal.id) &&
        !rejectedAnimals.some((r) => r.id === animal.id)
    );
    return available[currentAnimalIndex] || null;
  };

  // Get status badge class
  const getStatusClass = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'open':
        return 'status-open';
      case 'taken':
        return 'status-taken';
      default:
        return 'status-open';
    }
  };

  // Get animal card style based on swipe direction
  const getCardStyle = () => {
    if (!swipeDirection) return {};
    return {
      transform: `translateX(${swipeDirection === 'match' ? '100%' : '-100%'}) rotate(${
        swipeDirection === 'match' ? '15deg' : '-15deg'
      })`,
      opacity: 0,
      transition: 'all 0.5s ease-in-out'
    };
  };

  // Get match count
  const getMatchCount = () => {
    return matchedAnimals.length;
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1 className="app-title">🐾 Pet Adoption Center</h1>
        <p className="app-subtitle">Find your perfect companion or list a pet for adoption</p>
      </header>

      {notice && (
        <div className={`api-notice api-notice-${notice.type}`}>
          {notice.text}
        </div>
      )}

      <div className="tab-container">
        <button
          className={`tab-btn ${activeTab === 'adoption' ? 'active' : ''}`}
          onClick={() => setActiveTab('adoption')}
        >
          📋 Adoption Form
        </button>
        <button
          className={`tab-btn ${activeTab === 'addAnimal' ? 'active' : ''}`}
          onClick={() => setActiveTab('addAnimal')}
        >
          ➕ Add Animal
        </button>
        <button
          className={`tab-btn ${activeTab === 'swipe' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('swipe');
            resetSwipeSession();
          }}
        >
          💕 Pet Tinder ({getMatchCount()} matches)
        </button>
        <button
          className={`tab-btn ${activeTab === 'viewAnimals' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('viewAnimals');
            loadAnimalsFromDatabase();
          }}
        >
          📋 View Animals ({availableAnimals.length})
        </button>
      </div>

      <div className="container">
        {/* Adoption Form */}
        <div className={`form-section ${activeTab === 'adoption' ? 'active-form' : 'hidden-form'}`}>
          <h2>📋 Adoption Application</h2>

          <button
            className="view-animals-btn"
            onClick={() => {
              setShowAnimalList(!showAnimalList);
              loadAnimalsFromDatabase();
              filterAnimalsByCategory(category || '');
            }}
          >
            {showAnimalList ? 'Hide Available Animals' : '🐾 View Available Animals'}
          </button>

          {showAnimalList && (
            <div className="animal-list-container">
              <h3>Available Animals for Adoption</h3>
              <div className="filter-section">
                <label>Filter by Category:</label>
                <select onChange={(e) => filterAnimalsByCategory(e.target.value)}>
                  <option value="">All Categories</option>
                  <option value="Dog">🐕 Dog</option>
                  <option value="Cat">🐈 Cat</option>
                  <option value="Bird">🐦 Bird</option>
                  <option value="Rabbit">🐰 Rabbit</option>
                  <option value="Fish">🐠 Fish</option>
                  <option value="Other">🦔 Other</option>
                </select>
              </div>
              <div className="animal-grid">
                {isLoadingAnimals ? (
                  <p className="no-animals">Loading animals...</p>
                ) : filteredAnimals.length > 0 ? (
                  filteredAnimals.map((animal) => (
                    <div key={animal.id} className="animal-card-item">
                      <div className="animal-card-content">
                        <span className="animal-emoji">
                          <img style={{ height: '100%', width: '100%' }} src={animal.image} alt={animal.name} />
                        </span>
                        <div className="animal-info">
                          <strong>{animal.name}</strong>
                          <span>{animal.breed}</span>
                          <span>{animal.age}</span>
                        </div>
                      </div>
                      <button className="select-animal-btn" onClick={() => selectAnimalForAdoption(animal)}>
                        Select
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="no-animals">No animals available for adoption. Add some animals first!</p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                <option value="">Select Category</option>
                <option value="Dog">🐕 Dog</option>
                <option value="Cat">🐈 Cat</option>
                <option value="Bird">🐦 Bird</option>
                <option value="Rabbit">🐰 Rabbit</option>
                <option value="Fish">🐠 Fish</option>
                <option value="Other">🦔 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Breed *</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="e.g., Golden Retriever"
                required
              />
            </div>

            <div className="form-group">
              <label>Pet ID *</label>
              <input
                type="text"
                value={petId}
                onChange={(e) => setPetId(e.target.value)}
                placeholder="e.g., PET-2024-001"
                required
                readOnly={petId.startsWith('PET-')}
                style={petId.startsWith('PET-') ? { background: '#f5f5f5' } : {}}
              />
              {petId.startsWith('PET-') && (
                <small style={{ color: '#667eea', display: 'block', marginTop: '5px' }}>
                  Auto-generated from animal database
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Adoption Status *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    value="pending"
                    checked={adoptionStatus === 'pending'}
                    onChange={(e) => setAdoptionStatus(e.target.value)}
                  />
                  <span className="status-dot pending-dot"></span>
                  Pending
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="open"
                    checked={adoptionStatus === 'open'}
                    onChange={(e) => setAdoptionStatus(e.target.value)}
                  />
                  <span className="status-dot open-dot"></span>
                  Open
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="taken"
                    checked={adoptionStatus === 'taken'}
                    onChange={(e) => setAdoptionStatus(e.target.value)}
                  />
                  <span className="status-dot taken-dot"></span>
                  Taken
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Description of Pet *</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the pet's personality, age, special needs, etc."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Name of New Owner *</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                required
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label>Address *</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, City, State, ZIP"
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Submitting...
                </>
              ) : (
                '🐾 Submit Adoption'
              )}
            </button>
          </form>
        </div>

        {/* Add Animal Form */}
        <div className={`form-section ${activeTab === 'addAnimal' ? 'active-form' : 'hidden-form'}`}>
          <h2>➕ Add Animal for Adoption</h2>
          <form onSubmit={handleAddAnimal}>
            <div className="form-group">
              <label>Animal Name *</label>
              <input
                type="text"
                value={animalName}
                onChange={(e) => setAnimalName(e.target.value)}
                placeholder="e.g., Buddy"
                required
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select value={animalCategory} onChange={(e) => setAnimalCategory(e.target.value)} required>
                <option value="">Select Category</option>
                <option value="Dog">🐕 Dog</option>
                <option value="Cat">🐈 Cat</option>
                <option value="Bird">🐦 Bird</option>
                <option value="Rabbit">🐰 Rabbit</option>
                <option value="Fish">🐠 Fish</option>
                <option value="Other">🦔 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Breed *</label>
              <input
                type="text"
                value={animalBreed}
                onChange={(e) => setAnimalBreed(e.target.value)}
                placeholder="e.g., Golden Retriever"
                required
              />
            </div>

            <div className="form-group">
              <label>Age *</label>
              <input
                type="text"
                value={animalAge}
                onChange={(e) => setAnimalAge(e.target.value)}
                placeholder="e.g., 2 years, 3 months"
                required
              />
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    value="male"
                    checked={animalGender === 'male'}
                    onChange={(e) => setAnimalGender(e.target.value)}
                  />
                  ♂ Male
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="female"
                    checked={animalGender === 'female'}
                    onChange={(e) => setAnimalGender(e.target.value)}
                  />
                  ♀ Female
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                value={animalDescription}
                onChange={(e) => setAnimalDescription(e.target.value)}
                placeholder="Describe the animal's personality, health, special needs..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Image URL (optional)</label>
              <input
                type="text"
                value={animalImage}
                onChange={(e) => setAnimalImage(e.target.value)}
                placeholder="https://example.com/pet-image.jpg"
              />
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Adding Animal...
                </>
              ) : (
                '➕ Add Animal'
              )}
            </button>
          </form>
        </div>

        {/* Tinder-like Swipe Section */}
        <div className={`form-section ${activeTab === 'swipe' ? 'active-form' : 'hidden-form'}`}>
          <h2>💕 Pet Tinder - Find Your Match!</h2>
          <p className="swipe-subtitle">Swipe right to match with a pet, left to pass</p>

          {matchedAnimals.length > 0 && (
            <div className="matches-counter">
              ❤️ You have {matchedAnimals.length} match{matchedAnimals.length > 1 ? 'es' : ''}!
            </div>
          )}

          <div className="swipe-container">
            {getCurrentAnimal() ? (
              <div className="swipe-card-wrapper">
                <div className="swipe-card" style={getCardStyle()}>
                  <div className="swipe-card-content">
                    <div className="swipe-card-image">
                      <span className="animal-emoji-large">
                        <img
                          style={{ height: '100%', width: '100%' }}
                          src={getCurrentAnimal().image}
                          alt={getCurrentAnimal().name}
                        />
                      </span>
                    </div>
                    <div className="swipe-card-info">
                      <h3>{getCurrentAnimal().name}</h3>
                      <div className="swipe-card-details">
                        <span>🎯 {getCurrentAnimal().category}</span>
                        <span>🐾 {getCurrentAnimal().breed}</span>
                        <span>📅 {getCurrentAnimal().age}</span>
                        <span>⚤ {getCurrentAnimal().gender === 'male' ? '♂ Male' : '♀ Female'}</span>
                      </div>
                      <p className="swipe-description">{getCurrentAnimal().description}</p>
                    </div>
                  </div>
                </div>

                <div className="swipe-buttons">
                  <button
                    className="swipe-btn reject-btn"
                    onClick={() => handleSwipe('reject', getCurrentAnimal())}
                    disabled={isSwiping}
                  >
                    ✕ Reject
                  </button>
                  <button
                    className="swipe-btn match-btn"
                    onClick={() => handleSwipe('match', getCurrentAnimal())}
                    disabled={isSwiping}
                  >
                    ❤️ Match
                  </button>
                </div>
              </div>
            ) : (
              <div className="no-more-animals">
                <div className="no-more-content">
                  <span className="no-more-emoji">🎉</span>
                  <h3>No more animals to swipe!</h3>
                  <p>You've gone through all available animals.</p>
                  <div className="no-more-stats">
                    <div className="stat-item">
                      <span className="stat-number">{matchedAnimals.length}</span>
                      <span className="stat-label">Matches</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{rejectedAnimals.length}</span>
                      <span className="stat-label">Rejected</span>
                    </div>
                  </div>
                  <button className="reset-swipe-btn" onClick={resetSwipeSession}>
                    🔄 Start Over
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* View Animals Tab */}
        <div className={`form-section ${activeTab === 'viewAnimals' ? 'active-form' : 'hidden-form'}`}>
          <h2>📋 All Animals in Database</h2>

          <div className="filter-section">
            <label>Filter by Status:</label>
            <select onChange={(e) => filterAnimalsByStatus(e.target.value)}>
              <option value="">All Animals</option>
              <option value="available">Available</option>
              <option value="pending">Pending</option>
              <option value="adopted">Adopted</option>
            </select>
          </div>

          <div className="animal-grid full-grid">
            {isLoadingAnimals ? (
              <p className="no-animals">Loading animals...</p>
            ) : viewFilteredAnimals.length > 0 ? (
              viewFilteredAnimals.map((animal) => (
                <div key={animal.id} className="animal-card-full">
                  <div className="animal-card-header">
                    <span className="animal-emoji-large">
                      <img style={{ height: '100%', width: '100%' }} src={animal.image} alt={animal.name} />
                    </span>
                  </div>
                  <div className="animal-card-details">
                    <div className="d-flex justify-content-between align-items-center">
                      <h3>{animal.name}</h3>
                      <span className={`status-badge ${getStatusClass(animal.status)}`}>
                        {animal.status.toUpperCase()}
                      </span>
                    </div>

                    <p><strong>ID:</strong> {animal.id}</p>
                    <p><strong>Category:</strong> {animal.category}</p>
                    <p><strong>Breed:</strong> {animal.breed}</p>
                    <p><strong>Age:</strong> {animal.age}</p>
                    <p><strong>Gender:</strong> {animal.gender === 'male' ? '♂ Male' : '♀ Female'}</p>
                    <p><strong>Description:</strong> {animal.description}</p>
                    <p><small>Added: {new Date(animal.addedAt).toLocaleString()}</small></p>
                  </div>
                  <div className="animal-card-actions">
                    {animal.status === 'available' && (
                      <button
                        className="select-animal-btn full-btn"
                        onClick={() => {
                          populateAdoptionForm(animal);
                          setActiveTab('adoption');
                        }}
                      >
                        Adopt This Animal
                      </button>
                    )}
                    <div className="crud-btn-row">
                      <button className="edit-animal-btn" onClick={() => openEditModal(animal)}>
                        ✏️ Edit
                      </button>
                      <button className="delete-animal-btn" onClick={() => handleDeleteAnimal(animal)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-animals">No animals found in the database.</p>
            )}
          </div>
        </div>

        {/* Information Card Display */}
        {showCard && submittedData && (
          <div className="card-section">
            <div className="card-wrapper">
              <div className="card-header-badge">
                <span className="adoption-label">✅ Adoption Confirmed</span>
              </div>
              <div className="info-card">
                <div className="card-header">
                  <div className="card-title">
                    <span className="pet-emoji">🐾</span>
                    <span className="pet-category">{submittedData.category}</span>
                  </div>
                  <span className={`status-badge ${getStatusClass(submittedData.adoptionStatus)}`}>
                    {submittedData.adoptionStatus.toUpperCase()}
                  </span>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <span className="info-label">Pet ID:</span>
                    <span className="info-value">{submittedData.petId}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Breed:</span>
                    <span className="info-value">{submittedData.breed}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Description:</span>
                    <span className="info-value description-text">{submittedData.description}</span>
                  </div>
                  <div className="divider"></div>
                  <div className="info-row">
                    <span className="info-label">👤 Owner:</span>
                    <span className="info-value">{submittedData.ownerName}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">📞 Phone:</span>
                    <span className="info-value">{submittedData.phone}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">✉️ Email:</span>
                    <span className="info-value">{submittedData.email}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">📍 Address:</span>
                    <span className="info-value">{submittedData.address}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <span className="footer-icon">📅</span>
                  <small>Submitted: {new Date(submittedData.submittedAt).toLocaleString()}</small>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Match Popup */}
      {showMatchPopup && currentMatch && (
        <div className="match-popup-overlay">
          <div className="match-popup">
            <div className="match-popup-content">
              <div className="match-hearts">💕💕💕</div>
              <div className="match-emoji-large">
                <img style={{ height: '100%', width: '100%' }} src={currentMatch.image} alt={currentMatch.name} />
              </div>
              <h2>It's a Match!</h2>
              <p>You matched with <strong>{currentMatch.name}</strong>!</p>
              <div className="match-details">
                <span>{currentMatch.category}</span>
                <span>{currentMatch.breed}</span>
                <span>{currentMatch.age}</span>
              </div>
              <p className="match-message">Start the adoption process now!</p>
              <button className="match-confirm-btn" onClick={handleMatchConfirm}>
                💕 Start Adoption
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Animal Modal (Update) */}
      {editingAnimal && editForm && (
        <div className="match-popup-overlay" onClick={closeEditModal}>
          <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
            <h2>✏️ Edit {editingAnimal.name}</h2>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => handleEditFieldChange('name', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  value={editForm.category}
                  onChange={(e) => handleEditFieldChange('category', e.target.value)}
                  required
                >
                  <option value="Dog">🐕 Dog</option>
                  <option value="Cat">🐈 Cat</option>
                  <option value="Bird">🐦 Bird</option>
                  <option value="Rabbit">🐰 Rabbit</option>
                  <option value="Fish">🐠 Fish</option>
                  <option value="Other">🦔 Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Breed *</label>
                <input
                  type="text"
                  value={editForm.breed}
                  onChange={(e) => handleEditFieldChange('breed', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Age *</label>
                <input
                  type="text"
                  value={editForm.age}
                  onChange={(e) => handleEditFieldChange('age', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      value="male"
                      checked={editForm.gender === 'male'}
                      onChange={(e) => handleEditFieldChange('gender', e.target.value)}
                    />
                    ♂ Male
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      value="female"
                      checked={editForm.gender === 'female'}
                      onChange={(e) => handleEditFieldChange('gender', e.target.value)}
                    />
                    ♀ Female
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => handleEditFieldChange('status', e.target.value)}
                >
                  <option value="available">Available</option>
                  <option value="pending">Pending</option>
                  <option value="adopted">Adopted</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={editForm.description}
                  onChange={(e) => handleEditFieldChange('description', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={editForm.image}
                  onChange={(e) => handleEditFieldChange('image', e.target.value)}
                />
              </div>

              <div className="edit-modal-actions">
                <button type="submit" className="submit-btn" disabled={isSavingEdit}>
                  {isSavingEdit ? 'Saving...' : '💾 Save Changes'}
                </button>
                <button type="button" className="cancel-edit-btn" onClick={closeEditModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
