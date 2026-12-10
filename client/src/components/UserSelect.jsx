export const DUMMY_USERS = ['Alice', 'Bob', 'Charlie', 'Dana']
const STORAGE_KEY = 'threadlens_user'

export function getStoredUser() {
  const saved = sessionStorage.getItem(STORAGE_KEY)
  return DUMMY_USERS.includes(saved) ? saved : DUMMY_USERS[0]
}

export function setStoredUser(user) {
  sessionStorage.setItem(STORAGE_KEY, user)
}

function UserSelect({ user, onChange }) {
  return (
    <label className="user-select">
      <span>Acting as:</span>
      <select
        value={user}
        onChange={(e) => {
          setStoredUser(e.target.value)
          onChange(e.target.value)
        }}
      >
        {DUMMY_USERS.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

export default UserSelect
