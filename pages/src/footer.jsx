import React from "react";

function Footer() {
    return (
        <>
            {/* Add Footer only to certain pages */}
            <footer className="bg-blue-600 text-white py-4">
                <div className="container mx-auto text-center">
                    <p>&copy; Copyright <span style={{ color: '#FFA53B' }}>ReadSpeak</span>, LPU-Cavite.</p>
                </div>
            </footer>
        </>
    );
}

export default Footer;


