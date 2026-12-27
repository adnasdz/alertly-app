import { useEffect, useRef, useState } from 'react'
import { adminRequest } from './adminApi.js'
import CoordinatePicker from './CoordinatePicker.jsx'

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const NUMBER_FIELDS = ['age', 'heightCm', 'weightKg', 'latitude', 'longitude']

/* published: the field is required once users can see the profile */
const FIELDS = [
  { name: 'firstName', label: 'First name', required: true },
  { name: 'lastName', label: 'Last name', required: true },
  { name: 'age', label: 'Age', type: 'number', min: 0 },
  { name: 'heightCm', label: 'Height (cm)', type: 'number', min: 1 },
  { name: 'weightKg', label: 'Weight (kg)', type: 'number', min: 1 },
  { name: 'location', label: 'Location', published: true },
  { name: 'latitude', label: 'Latitude', type: 'number', step: 'any', published: true },
  { name: 'longitude', label: 'Longitude', type: 'number', step: 'any', published: true },
  { name: 'lastRecordedIncidentDate', label: 'Last incident date', type: 'date' },
  { name: 'warningCategory', label: 'Warning category' },
  { name: 'riskLevel', label: 'Risk level', options: ['low', 'medium', 'high'] },
  { name: 'alertStatus', label: 'Alert status' },
]

function toFormData(profile) {
  return {
    firstName: profile?.first_name || '',
    lastName: profile?.last_name || '',
    age: profile?.age ?? '',
    heightCm: profile?.height_cm ?? '',
    weightKg: profile?.weight_kg ?? '',
    location: profile?.location || '',
    latitude: profile?.latitude ?? '',
    longitude: profile?.longitude ?? '',
    modusOperandi: profile?.modus_operandi || '',
    lastRecordedIncidentDate: profile?.last_recorded_incident_date || '',
    warningCategory: profile?.warning_category || 'Simulated example',
    riskLevel: profile?.risk_level || 'medium',
    alertStatus: profile?.alert_status || 'demo',
    photo: profile?.avatar || '',
  }
}

function toPayload({ photo, ...fields }) {
  const numbers = NUMBER_FIELDS.map((name) => [name, fields[name] === '' ? null : Number(fields[name])])
  return { ...fields, ...Object.fromEntries(numbers), avatar: photo }
}

function Field({ field, value, isPublished, onChange }) {
  const { name, label, options, required, published, ...input } = field
  const update = (event) => onChange(name, event.target.value)

  return (
    <label>
      {label}
      {options ? (
        <select value={value} onChange={update}>
          {options.map((option) => (
            <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>
          ))}
        </select>
      ) : (
        <input {...input} required={required || (published && isPublished)} value={value} onChange={update} />
      )}
    </label>
  )
}

/** Creates a profile, or edits the one that is passed in. */
export default function ProfileForm({ profile, onSaved, onCancel, onError }) {
  const [formData, setFormData] = useState(() => toFormData(profile))
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const formRef = useRef(null)
  const isPublished = Boolean(profile?.published)

  useEffect(() => {
    formRef.current.scrollIntoView({ block: 'start' })
  }, [])

  function updateField(name, value) {
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handlePhotoChange(event) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return

    if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES) {
      onError(file.size > MAX_PHOTO_BYTES
        ? 'The photo must be smaller than 5 MB.'
        : 'Use a JPG, PNG, WebP or GIF image.')
      input.value = ''
      return
    }

    setUploadingPhoto(true)
    onError('')

    const body = new FormData()
    body.append('photo', file)

    try {
      const { imageUrl } = await adminRequest('/admin/upload-photo', { method: 'POST', body })
      updateField('photo', imageUrl)
    } catch (error) {
      onError(error.message)
    } finally {
      setUploadingPhoto(false)
      input.value = ''
    }
  }

  async function save(event) {
    event.preventDefault()
    if (savingRef.current || uploadingPhoto) return
    savingRef.current = true
    setSaving(true)
    onError('')

    try {
      const data = await adminRequest(profile ? `/admin/profiles/${profile.id}` : '/admin/profiles', {
        method: profile ? 'PUT' : 'POST',
        body: toPayload(formData),
      })
      onSaved(data.profile)
    } catch (error) {
      onError(error.message)
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <form ref={formRef} className="admin-form" onSubmit={save}>
      <h3>{profile ? 'Edit profile' : 'Add profile'}</h3>

      {isPublished && (
        <p className="admin-map-help">
          This profile is published, so its name, location and coordinates are required.
        </p>
      )}

      <div className="admin-photo-upload">
        <label htmlFor="profile-photo">Profile photo</label>
        <input
          id="profile-photo"
          type="file"
          accept={PHOTO_TYPES.join(',')}
          onChange={handlePhotoChange}
          disabled={saving || uploadingPhoto}
        />

        <p className="admin-photo-help">
          Choose an image from your computer. Maximum size: 5 MB.
        </p>

        {uploadingPhoto && <p>Uploading photo...</p>}

        {formData.photo && (
          <div className="admin-photo-preview">
            <img src={formData.photo} alt="Selected profile photo" />
          </div>
        )}
      </div>

      <div className="admin-form-grid">
        {FIELDS.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={formData[field.name]}
            isPublished={isPublished}
            onChange={updateField}
          />
        ))}
      </div>

      <CoordinatePicker
        latitude={formData.latitude}
        longitude={formData.longitude}
        onPick={(latitude, longitude) =>
          setFormData((current) => ({ ...current, latitude, longitude }))
        }
      />

      <label className="admin-form-description">
        Scenario description
        <textarea
          rows="4"
          value={formData.modusOperandi}
          onChange={(event) => updateField('modusOperandi', event.target.value)}
        />
      </label>

      <div className="admin-form-actions">
        <button type="submit" disabled={saving || uploadingPhoto}>
          {saving ? 'Saving...' : uploadingPhoto ? 'Uploading photo...' : profile ? 'Save changes' : 'Create profile'}
        </button>

        <button type="button" className="admin-cancel" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
