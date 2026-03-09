export default function Ping() {
    return (
        <div style={{ padding: '50px', background: '#071027', color: 'white', minHeight: '100vh' }}>
            <h1>Routing Test: SUCCESS</h1>
            <p>If you see this, the Next.js router is working.</p>
        </div>
    )
}

export async function getServerSideProps() {
    return { props: {} }
}
