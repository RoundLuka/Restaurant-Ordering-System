export default function SupportIcon({ className = "size-6" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
            <path d="M5 14h2v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Z" />
            <path d="M19 14h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" />
            <path d="M17 20v1a2 2 0 0 1-2 2h-3" />
        </svg>
    );
}
