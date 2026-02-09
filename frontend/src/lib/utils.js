// Simplified cn utility without external dependencies
export function cn(...inputs) {
  return inputs.filter(Boolean).join(" ");
}

export function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short', 
        day: 'numeric'
    });
}
