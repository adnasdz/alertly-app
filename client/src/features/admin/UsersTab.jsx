import { formatDate } from './formatDate.js'
import IdentityNumber from './IdentityNumber.jsx'

export default function UsersTab({ users }) {
  return (
    <section>
      <h2>Registered users</h2>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>ID card number</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan="5">No users yet.</td>
              </tr>
            )}

            {users.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>{item.role}</td>
                <td><IdentityNumber user={item} /></td>
                <td>{formatDate(item.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
