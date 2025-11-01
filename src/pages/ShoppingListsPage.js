import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../shared/AppHeader';
import Toolbar from '../shared/Toolbar';
import ShoppingListCard from '../components/ShoppingListCard';
import EmptyState from '../components/EmptyState';
import Icon from '../shared/icons/Icon';
import './ShoppingListsPage.css';

const ShoppingListsPage = ({ 
  lists, 
  onCreate, 
  onArchive, 
  onDelete, 
  onLeave,
  currentUserEmail 
}) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [listToLeave, setListToLeave] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  const activeLists = lists.filter(list => 
    !list.archived && (
      list.owner === currentUserEmail || 
      list.members.some(m => m.email === currentUserEmail)
    )
  );
  const filteredLists = activeLists.filter(list =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (onCreate && newListName.trim()) {
      const newList = onCreate(newListName.trim());
      if (newList && newList.id) {
        navigate(`/shopping-lists/${newList.id}`);
      }
      setNewListName('');
      setShowCreateModal(false);
    }
  };

  const handleCreateCancel = () => {
    setNewListName('');
    setShowCreateModal(false);
  };

  const handleOpen = (listId) => {
    navigate(`/shopping-lists/${listId}`);
  };

  const handleLeaveClick = (listId) => {
    setListToLeave(listId);
    setShowLeaveConfirm(true);
  };

  const handleLeaveConfirm = () => {
    if (onLeave && listToLeave) {
      onLeave(listToLeave);
      navigate('/');
    }
    setShowLeaveConfirm(false);
    setListToLeave(null);
  };

  const handleLeaveCancel = () => {
    setShowLeaveConfirm(false);
    setListToLeave(null);
  };

  return (
    <div className="shopping-lists-page">
      <AppHeader
        title="Shopping Lists"
        showSearch={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <Toolbar>
        <button className="primary-button" onClick={() => setShowCreateModal(true)}>
          <Icon name="plus" size={18} /> Create New List
        </button>
        <button 
          className="secondary-button"
          onClick={() => navigate('/shopping-lists/archive')}
        >
          <Icon name="archive" size={18} /> View Archive
        </button>
      </Toolbar>
      {filteredLists.length === 0 ? (
        <EmptyState 
          message="You don't have any shopping lists yet. Tap 'Create New List' to get started."
          actionLabel="Create New List"
          onAction={() => setShowCreateModal(true)}
        />
      ) : (
        <div className="list-grid">
          {filteredLists.map(list => {
            const isOwner = list.owner === currentUserEmail;
            const isMember = !isOwner && list.members.some(m => m.email === currentUserEmail);
            return (
              <ShoppingListCard
                key={list.id}
                list={list}
                isOwner={isOwner}
                onOpen={() => handleOpen(list.id)}
                onArchive={isOwner ? () => onArchive && onArchive(list.id) : undefined}
                onDelete={isOwner ? () => {
                  if (onDelete) {
                    onDelete(list.id);
                    navigate('/');
                  }
                } : undefined}
                onLeave={isMember ? () => handleLeaveClick(list.id) : undefined}
              />
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={handleCreateCancel}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New List</h3>
            <form onSubmit={handleCreateSubmit}>
              <div className="modal-form-group">
                <label>List name</label>
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="modal-input"
                  placeholder="Enter list name"
                  required
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCreateCancel}>
                  Cancel
                </button>
                <button type="submit" className="create-confirm-btn">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLeaveConfirm && (
        <div className="modal-overlay" onClick={handleLeaveCancel}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Leave List?</h3>
            <p>Are you sure you want to leave this shopping list? You will need to be invited again to rejoin.</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={handleLeaveCancel}>
                Cancel
              </button>
              <button className="leave-confirm-btn" onClick={handleLeaveConfirm}>
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingListsPage;

