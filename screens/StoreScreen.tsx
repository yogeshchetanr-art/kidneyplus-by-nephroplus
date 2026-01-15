
import React, { useState, useMemo } from 'react';
// FIX: Imported 'HealthProduct' type to resolve 'Cannot find name' error.
import { Page, StoreTab, Testimonial, Bundle, HealthProduct } from '../types';
import { MOCK_MEDICINES, MOCK_LAB_TESTS, MOCK_PRODUCTS, MOCK_TESTIMONIALS, MOCK_BUNDLES } from '../data/mockData';
import {
    ChevronLeftIcon, SearchIcon, StethoscopeIcon, StarIcon, InfoIcon, LeafIcon, DropletIcon, ChevronRightIcon,
    PrescriptionIcon, BeakerIcon, ShoppingBagIcon
} from '../components/icons';
import { MedicineCard, LabTestCard, ProductCard } from '../components/StoreCards';

interface StoreScreenProps {
  setActivePage: (page: Page) => void;
}

// Main Hub Component
const GridButton: React.FC<{
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    onClick: () => void;
}> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="bg-white p-6 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center space-y-3 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="w-16 h-16 bg-primary-lighter rounded-full flex items-center justify-center text-accent">{React.cloneElement(icon, { className: 'w-8 h-8' })}</div>
        <p className="font-bold text-text-primary">{label}</p>
    </button>
);

// Generic Section Components
const SectionHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
    <header className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 mr-2">
            <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
    </header>
);

// New component for carousel card
const ProductCarouselCard: React.FC<{ product: HealthProduct }> = ({ product }) => (
    <div className="flex-shrink-0 w-40 bg-white rounded-lg shadow-sm p-3 space-y-2 mr-3 text-center">
        <img src={product.imageUrl} alt={product.name} className="w-24 h-24 object-contain mx-auto"/>
        <h4 className="font-bold text-text-primary text-xs truncate">{product.name}</h4>
        <p className="text-sm font-bold text-primary">₹{product.price}</p>
        <button className="w-full bg-primary-lighter text-primary text-xs font-bold py-1.5 px-2 rounded-md hover:bg-primary-light transition-colors">View</button>
    </div>
);

// New component for testimonial card
const TestimonialCard: React.FC<{ testimonial: Testimonial }> = ({ testimonial }) => (
    <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-2">
            {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`} isFilled={i < testimonial.rating} />
            ))}
        </div>
        <p className="text-sm text-text-secondary italic">"{testimonial.text}"</p>
        <p className="text-xs font-bold text-text-primary mt-3 text-right">— {testimonial.author}, {testimonial.stage}</p>
    </div>
);

// New component for bundle card
const BundleCard: React.FC<{ bundle: Bundle }> = ({ bundle }) => (
    <div className="bg-white rounded-lg shadow-sm p-4">
        <img src={bundle.imageUrl} alt={bundle.title} className="w-full h-24 object-cover rounded-md mb-3" />
        <h4 className="font-bold text-text-primary">{bundle.title}</h4>
        <p className="text-xs text-text-secondary mt-1">{bundle.includes.join(' + ')}</p>
        <div className="flex justify-between items-center mt-3">
            <p className="text-lg font-bold text-primary">₹{bundle.price}</p>
            <button className="bg-primary text-white font-bold py-1.5 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">Book Now</button>
        </div>
    </div>
);

// New component for insight card
const InsightCard: React.FC<{ icon: React.ReactElement, text: string }> = ({ icon, text }) => (
    <div className="bg-white rounded-lg shadow-sm p-4 flex items-center space-x-3 hover:bg-gray-50 cursor-pointer">
        <div className="w-10 h-10 bg-primary-lighter rounded-full flex items-center justify-center text-accent">{icon}</div>
        <p className="text-sm font-semibold text-text-primary flex-1">{text}</p>
    </div>
);


// Main Screen Component
const StoreScreen: React.FC<StoreScreenProps> = ({ setActivePage }) => {
    const [activeView, setActiveView] = useState<'main' | StoreTab>('main');

    const renderContent = () => {
        switch (activeView) {
            case 'Medicines':
                return (
                    <div>
                        <SectionHeader title="Buy Medicines" onBack={() => setActiveView('main')} />
                        <div className="relative mb-4">
                            <input type="text" placeholder="Search medicines..." className="w-full pl-10 pr-4 py-2 border rounded-lg text-gray-900" />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                        </div>
                        <div className="space-y-4">
                            {MOCK_MEDICINES.map(med => <MedicineCard key={med.id} med={med} />)}
                        </div>
                    </div>
                );
            case 'Lab Tests':
                 return (
                    <div>
                        <SectionHeader title="Book Lab Tests" onBack={() => setActiveView('main')} />
                        <div className="space-y-4">
                            {MOCK_LAB_TESTS.map(test => <LabTestCard key={test.id} test={test} />)}
                        </div>
                    </div>
                );
            case 'Products':
                return (
                    <div>
                        <SectionHeader title="Products & Devices" onBack={() => setActiveView('main')} />
                         <div className="grid grid-cols-2 gap-4">
                            {MOCK_PRODUCTS.map(prod => <ProductCard key={prod.id} product={prod} />)}
                        </div>
                    </div>
                );
            case 'Services':
                // This case is now handled by navigating to a dedicated screen
                // We leave it here to prevent breaking anything, but it shouldn't be reached
                // from the main grid anymore.
                return (
                    <div>
                         <SectionHeader title="Consultations" onBack={() => setActiveView('main')} />
                         <p>Loading consultations...</p>
                    </div>
                );
            case 'main':
            default:
                return (
                    <>
                        <header>
                            <h1 className="text-3xl font-bold text-text-primary">Health Store</h1>
                            <p className="text-text-secondary mt-1">Verified resources for your kidney journey.</p>
                        </header>
                        <div className="grid grid-cols-2 gap-4 mt-6">
                            <GridButton icon={<PrescriptionIcon />} label="Buy Medicines" onClick={() => setActiveView('Medicines')} />
                            <GridButton icon={<BeakerIcon />} label="Lab Tests" onClick={() => setActiveView('Lab Tests')} />
                            <GridButton icon={<ShoppingBagIcon />} label="Products" onClick={() => setActiveView('Products')} />
                            <GridButton icon={<StethoscopeIcon />} label="Consultation" onClick={() => setActivePage(Page.ConsultationHub)} />
                        </div>

                        <div className="mt-8 space-y-8">
                            {/* Promotional Banner */}
                            <div className="bg-gradient-to-r from-primary to-blue-800 text-white p-4 rounded-lg shadow-lg flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg">Consult a Nephrologist - Free</h3>
                                    <p className="text-sm">Book your first consultation today.</p>
                                </div>
                                <button onClick={() => setActivePage(Page.ConsultationHub)} className="bg-white text-primary font-bold py-1 px-3 rounded-md text-sm">Book Now</button>
                            </div>

                            {/* Trending Products Carousel */}
                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4">Trending Health Products</h2>
                                <div className="flex overflow-x-auto pb-4 -mx-4 px-4">
                                    {MOCK_PRODUCTS.slice(0, 4).map(prod => <ProductCarouselCard key={prod.id} product={prod} />)}
                                </div>
                            </section>

                            {/* Patient Testimonials */}
                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4">What Our Patients Say</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {MOCK_TESTIMONIALS.map(t => <TestimonialCard key={t.id} testimonial={t} />)}
                                </div>
                            </section>
                            
                            {/* Bundled Offers */}
                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4">Bundled Offers</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {MOCK_BUNDLES.map(b => <BundleCard key={b.id} bundle={b} />)}
                                </div>
                            </section>

                            {/* Health Insights */}
                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4">Health Insights</h2>
                                <div className="grid grid-cols-1 gap-3">
                                    <InsightCard icon={<InfoIcon className="w-6 h-6"/>} text="How to read your kidney test report" />
                                    <InsightCard icon={<LeafIcon className="w-6 h-6"/>} text="5 kidney-friendly food swaps" />
                                    <InsightCard icon={<DropletIcon className="w-6 h-6"/>} text="Hydration checklist for CKD patients" />
                                </div>
                            </section>
                        </div>
                    </>
                );
        }
    };
    
    return (
        <div className="p-4 space-y-8">
            {renderContent()}
        </div>
    );
};

export default StoreScreen;
