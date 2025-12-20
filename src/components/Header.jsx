import { UserButton, useUser } from '@insforge/react';
import { Bell } from 'lucide-react';

export default function Header() {
  const { user } = useUser();

  return (
    <header style={{
      backgroundColor: 'white',
      borderBottom: '1px solid #e5e7eb',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>
          Welcome back, {user?.name || 'User'}!
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
          Manage your newsletters and grow your audience
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button style={{
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '0.5rem',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Bell size={20} color="var(--gray)" />
        </button>
        <UserButton />
      </div>
    </header>
  );
}
