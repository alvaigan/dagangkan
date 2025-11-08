import Navigation from './Navigation';

export default function Layout({ children }) {
    return (
        <>
            <Navigation />
            <div className="min-h-screen bg-gray-50">
                <div className="container mx-auto py-8 px-4">
                    {children}
                </div>
            </div>
        </>
    );
}
