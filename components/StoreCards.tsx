
import React from 'react';
import { Medicine, LabTest, HealthProduct } from '../types';
import { RxIcon, StarIcon } from './icons';

export const MedicineCard: React.FC<{ med: Medicine }> = ({ med }) => (
    <div className="bg-white rounded-lg shadow-sm p-4 flex space-x-4">
        <img src={med.imageUrl} alt={med.name} className="w-20 h-20 object-cover rounded-md"/>
        <div className="flex-1">
            <h3 className="font-bold text-text-primary">{med.name} <span className="text-sm font-normal text-text-secondary">{med.strength}</span></h3>
            <p className="text-xs text-text-secondary">by {med.manufacturer}</p>
            {med.requiresPrescription && <div className="mt-1 text-xs inline-flex items-center space-x-1 bg-accent-light text-accent font-semibold px-2 py-0.5 rounded-full"><RxIcon className="w-3 h-3"/><span>Rx Required</span></div>}
            <div className="flex justify-between items-center mt-2">
                <div>
                    <p className="text-lg font-bold text-primary">₹{med.price.toFixed(2)}</p>
                    <p className="text-xs text-text-secondary line-through">MRP ₹{med.mrp.toFixed(2)}</p>
                </div>
                <button className="bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">Buy Now</button>
            </div>
        </div>
    </div>
);

export const LabTestCard: React.FC<{ test: LabTest }> = ({ test }) => (
     <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="font-bold text-text-primary">{test.name}</h3>
        <p className="text-xs text-text-secondary mt-1">{test.includes.join(', ')}</p>
        <div className="flex flex-wrap gap-2 my-2">
            {test.homeCollection && <span className="text-xs bg-green-100 text-green-800 font-semibold px-2 py-0.5 rounded-full">Home Collection</span>}
            {test.requiresFasting && <span className="text-xs bg-yellow-100 text-yellow-800 font-semibold px-2 py-0.5 rounded-full">Fasting Required</span>}
        </div>
        <div className="flex justify-between items-center mt-3">
             <div>
                <p className="text-lg font-bold text-primary">₹{test.price}</p>
                <p className="text-xs text-text-secondary line-through">MRP ₹{test.mrp}</p>
            </div>
            <button className="bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">Book Now</button>
        </div>
    </div>
);

export const ProductCard: React.FC<{ product: HealthProduct }> = ({ product }) => (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden text-center">
        <img src={product.imageUrl} alt={product.name} className="w-full h-36 object-contain bg-gray-50 p-2"/>
        <div className="p-3">
            <p className="text-xs text-text-secondary font-semibold">{product.brand}</p>
            <h4 className="font-bold text-text-primary text-sm truncate">{product.name}</h4>
            <div className="flex items-center justify-center space-x-1 my-1">
                <StarIcon className="w-4 h-4 text-yellow-400"/>
                <span className="text-xs font-bold">{product.rating}</span>
                <span className="text-xs text-text-secondary">({product.reviewCount})</span>
            </div>
            <p className="text-lg font-bold text-primary">₹{product.price}</p>
            <button className="mt-2 w-full bg-primary text-white text-sm font-bold py-2 px-3 rounded-md hover:bg-primary-dark transition-colors">View Product</button>
        </div>
    </div>
);