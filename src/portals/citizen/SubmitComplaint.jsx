import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import { SAMPLE_PHOTO_DRAIN } from '../../data/seedData';
import { CivicMap } from '../../components/CivicMap';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconCamera,
  IconCheckCircle,
  IconInfo,
  IconMapPin,
  IconSend,
  IconTrash,
} from '../../components/Icons';

export function SubmitComplaint({ onSuccessTrack, onCancel }) {
  const { submitComplaint } = usePlatform();

  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Roads, Drainage & Water');
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState({ x: 46, y: 52 });
  const [hasMovedPin, setHasMovedPin] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [touched, setTouched] = useState({});
  const [reviewStep, setReviewStep] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const descError =
    touched.description && description.trim().length < 15
      ? 'Please describe the problem in at least 15 characters so officers understand what happened.'
      : '';
  const locError =
    touched.location && !location.trim() && !hasMovedPin
      ? 'Please type a street address/landmark or click on the map to place a location pin.'
      : '';

  const canProceed = description.trim().length >= 15 && (location.trim().length > 0 || hasMovedPin);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotos((prev) => [
          ...prev,
          { id: `up-${Date.now()}-${Math.random()}`, name: file.name, url: reader.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleMapSelect = (newCoords, suggestedAddr) => {
    setCoords(newCoords);
    setHasMovedPin(true);
    if (!location.trim() || location.includes('Map Pin') || location.includes('Grid (')) {
      setLocation(suggestedAddr);
    }
  };

  const handleReviewClick = (e) => {
    e.preventDefault();
    setTouched({ description: true, location: true });
    if (!canProceed) return;
    setReviewStep(true);
  };

  const handleFinalSubmit = () => {
    const finalLocation = location.trim() || `Map Pin (${coords.x}%, ${coords.y}%)`;
    const created = submitComplaint({
      description: description.trim(),
      location: finalLocation,
      coords,
      category,
      photos,
    });
    setSubmittedRecord(created);
  };

  if (submittedRecord) {
    return (
      <div className="card card-padded" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="flex-col items-center text-center gap-3" style={{ textAlign: 'center', padding: '16px 8px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'var(--success-soft)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid var(--success-border)',
            }}
          >
            <IconCheckCircle size={28} />
          </div>
          <h1 style={{ fontSize: 22 }}>Complaint Submitted Successfully</h1>
          <p className="text-sm text-muted" style={{ maxWidth: 500 }}>
            Your report has been logged in the central system and queued for Complaint Review Officer screening.
          </p>

          <div
            style={{
              padding: '14px 24px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-medium)',
              borderRadius: 10,
              marginTop: 6,
            }}
          >
            <div className="text-xs text-muted font-semibold" style={{ textTransform: 'uppercase' }}>
              Your Tracking ID
            </div>
            <div className="mono font-bold" style={{ fontSize: 22, color: 'var(--civic-navy)', marginTop: 2 }}>
              {submittedRecord.id}
            </div>
          </div>

          <div className="callout callout-info mt-3" style={{ textAlign: 'left', width: '100%' }}>
            <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div className="text-sm">
              <strong>What happens next:</strong> An officer will verify the location and review AI-suggested
              authorities before forwarding tasks to the relevant departments. Switch to the{' '}
              <strong>2. Review Officer</strong> tab above at any time to screen this exact complaint!
            </div>
          </div>

          <div className="flex items-center gap-3 wrap mt-4">
            <button type="button" className="btn btn-primary" onClick={() => onSuccessTrack(submittedRecord.id)}>
              Track This Complaint
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSubmittedRecord(null);
                setReviewStep(false);
                setDescription('');
                setLocation('');
                setPhotos([]);
                setTouched({});
              }}
            >
              Submit Another Complaint
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Submit a Civic Complaint</h1>
          <p className="page-subtitle">
            Provide clear details and a precise location so Review Officers can route your issue quickly.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          <IconArrowLeft size={15} />
          <span>Back to Home</span>
        </button>
      </div>

      {reviewStep ? (
        <div className="card card-padded">
          <h2 style={{ fontSize: 17 }} className="mb-2">
            Review Your Submission Before Sending
          </h2>
          <p className="text-sm text-muted mb-4">
            Please verify your description, location, and photographs. You can still go back and edit any field.
          </p>

          <div className="flex-col gap-3">
            <div style={{ padding: 14, background: 'var(--bg-subtle)', borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <div className="text-xs text-muted font-semibold">COMPLAINT DESCRIPTION</div>
              <div className="mt-1 font-semibold">{description}</div>
            </div>
            <div className="grid-2">
              <div style={{ padding: 14, background: 'var(--bg-subtle)', borderRadius: 8, border: '1px solid var(--border-light)' }}>
                <div className="text-xs text-muted font-semibold">LOCATION</div>
                <div className="mt-1 font-semibold">{location || `Map Pin (${coords.x}%, ${coords.y}%)`}</div>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-subtle)', borderRadius: 8, border: '1px solid var(--border-light)' }}>
                <div className="text-xs text-muted font-semibold">ATTACHED PHOTOGRAPHS</div>
                <div className="mt-1 font-semibold">{photos.length} photo(s) attached</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 mt-4 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setReviewStep(false)}>
              <IconArrowLeft size={15} />
              <span>Edit Information</span>
            </button>
            <button type="button" className="btn btn-primary btn-lg" onClick={handleFinalSubmit}>
              <IconSend size={16} />
              <span>Confirm &amp; Submit Complaint</span>
            </button>
          </div>
        </div>
      ) : (
        <form className="card card-padded" onSubmit={handleReviewClick} noValidate>
          <div className="callout callout-info mb-4">
            <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div className="text-sm">
              <strong>Tips for faster routing:</strong> Mention what is broken or unsafe, any pole/house numbers,
              and whether water, electricity, roads, or waste are involved. Fields marked with{' '}
              <span className="required-star">*</span> are required.
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cmp-category" className="form-label">
              General Topic (Optional)
            </label>
            <select
              id="cmp-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Roads, Drainage &amp; Water</option>
              <option>Streetlighting &amp; Electrical Safety</option>
              <option>Waste, Debris &amp; Sanitation</option>
              <option>Multi-Department Infrastructure</option>
              <option>Traffic &amp; Pedestrian Safety</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cmp-desc" className="form-label">
              Complaint Description <span className="required-star">*</span>
            </label>
            <textarea
              id="cmp-desc"
              className={`textarea ${descError ? 'error' : ''}`}
              rows={4}
              placeholder="Example: A burst water pipe outside 42 Crescent Road is flooding the sidewalk next to an open electrical junction box..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, description: true }))}
            />
            <div className="flex justify-between items-center">
              {descError ? (
                <span className="form-error">
                  <IconAlertTriangle size={13} />
                  {descError}
                </span>
              ) : (
                <span className="form-hint">Minimum 15 characters. Include visible hazards or landmarks.</span>
              )}
              <span className="text-xs text-muted mono">{description.trim().length} chars</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cmp-location" className="form-label">
              <IconMapPin size={14} />
              <span>
                Location (Typed Address or Map Pin) <span className="required-star">*</span>
              </span>
            </label>
            <input
              id="cmp-location"
              className={`input ${locError ? 'error' : ''}`}
              placeholder="Type street address, intersection, or landmark (or click the map below)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, location: true }))}
            />
            {locError && (
              <span className="form-error">
                <IconAlertTriangle size={13} />
                {locError}
              </span>
            )}
            <div className="mt-2">
              <CivicMap
                interactive
                coords={coords}
                locationText={location}
                onSelectLocation={handleMapSelect}
                height={220}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <IconCamera size={14} />
              <span>Photographs (Optional, Recommended)</span>
            </label>
            <div className="flex items-center gap-3 wrap">
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <IconCamera size={14} />
                <span>Upload Image File</span>
                <input type="file" accept="image/*" multiple onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setPhotos((prev) => [
                    ...prev,
                    { id: `sample-${Date.now()}`, name: 'sample-civic-photo.svg', url: SAMPLE_PHOTO_DRAIN },
                  ])
                }
              >
                + Attach Sample Civic Photo
              </button>
            </div>

            {photos.length > 0 && (
              <div className="flex wrap gap-3 mt-3">
                {photos.map((ph) => (
                  <div
                    key={ph.id}
                    style={{
                      width: 190,
                      borderRadius: 8,
                      border: '1px solid var(--border-medium)',
                      overflow: 'hidden',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <img src={ph.url} alt={ph.name} style={{ width: '100%', height: 105, objectFit: 'cover', display: 'block' }} />
                    <div className="flex items-center justify-between" style={{ padding: '6px 8px' }}>
                      <span className="text-xs text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ph.name}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: 3, color: 'var(--danger)' }}
                        aria-label={`Remove ${ph.name}`}
                        onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== ph.id))}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
            <span className="text-xs text-muted">
              Next step lets you review and edit everything before final submission.
            </span>
            <button type="submit" className="btn btn-primary btn-lg" disabled={!canProceed && Object.keys(touched).length > 0}>
              Review &amp; Submit Complaint
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
