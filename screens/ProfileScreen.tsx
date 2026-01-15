
import React, { useState, useRef, useEffect } from 'react';
import { Page, PersonalInfo } from '../types';
import { 
    ChevronLeftIcon, UserIcon, CameraIcon, MailIcon, PhoneIcon, LocationIcon, CakeIcon, 
    StethoscopeIcon,
    ShieldIcon, SupportIcon, LogoutIcon, ChevronRightIcon, CalendarIcon, UsersIcon
} from '../components/icons';
import { supabase } from '../lib/supabaseClient';
import * as db from '../services/dbService';

interface ProfileScreenProps {
  setActivePage: (page: Page) => void;
  profilePicture: string | null;
  setProfilePicture: (pic: string | null) => void;
  personalInfo: PersonalInfo;
  setPersonalInfo: (info: PersonalInfo) => void;
}

const InfoRow: React.FC<{ icon: React.ReactElement<{ className?: string }>; label: string; value: string }> = ({ icon, label, value }) => (
    <div className="flex items-center space-x-4">
        <div className="text-primary">{React.cloneElement(icon, { className: "w-5 h-5"})}</div>
        <div>
            <p className="text-xs text-text-secondary">{label}</p>
            <p className="text-sm font-medium text-text-primary">{value || 'Not set'}</p>
        </div>
    </div>
);

const EditInfoRow: React.FC<{ icon: React.ReactElement<{ className?: string }>; label: string; name: string; value: string; type?: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void; children?: React.ReactNode; disabled?: boolean, helpText?: string }> = ({ icon, label, name, value, type = 'text', onChange, children, disabled, helpText }) => (
    <div className="flex items-start space-x-4">
        <div className="text-primary mt-2">{React.cloneElement(icon, { className: "w-5 h-5"})}</div>
        <div className="flex-1">
            <label htmlFor={name} className="text-xs text-text-secondary">{label}</label>
            {children || (
                <input 
                    type={type} 
                    id={name}
                    name={name}
                    value={value || ''}
                    onChange={onChange}
                    disabled={disabled}
                    className="w-full p-1 border-b text-sm font-medium text-gray-900 focus:outline-none focus:border-primary bg-transparent disabled:bg-gray-100 disabled:text-gray-500"
                />
            )}
            {helpText && <p className="text-xs text-gray-400 mt-1">{helpText}</p>}
        </div>
    </div>
);


const SettingsRow: React.FC<{ icon: React.ReactElement<{ className?: string }>; label: string }> = ({ icon, label }) => (
    <button className="flex items-center space-x-4 w-full text-left p-3 rounded-lg hover:bg-gray-100 transition-colors">
        <div className="text-primary">{React.cloneElement(icon, { className: "w-6 h-6"})}</div>
        <p className="text-sm font-medium text-text-primary flex-1">{label}</p>
        <ChevronRightIcon className="w-4 h-4 text-gray-400" />
    </button>
);

const ProfileScreen: React.FC<ProfileScreenProps> = ({ setActivePage, profilePicture, setProfilePicture, personalInfo, setPersonalInfo }) => {
  const [isEditingPersonalInfo, setIsEditingPersonalInfo] = useState(false);
  const [tempPersonalInfo, setTempPersonalInfo] = useState(personalInfo);
  const [isUploading, setIsUploading] = useState(false); 
  
  const [isEditingEmergency, setIsEditingEmergency] = useState(false);
  const [emergencyContact, setEmergencyContact] = useState({
      name: 'Jane Doe',
      phone: '+1 (098) 765-4321',
  });
  const [tempEmergencyContact, setTempEmergencyContact] = useState(emergencyContact);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditingPersonalInfo) {
      setTempPersonalInfo(personalInfo);
    }
  }, [personalInfo, isEditingPersonalInfo]);

  const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          
          if (!file.type.startsWith('image/')) {
              alert("Please upload an image file.");
              return;
          }
          if (file.size > 5 * 1024 * 1024) { // 5MB
              alert("File size too large. Please use an image under 5MB.");
              return;
          }

          setIsUploading(true);
          try {
              const url = await db.uploadProfilePicture(file);
              if (url) {
                  setProfilePicture(url);
                  setPersonalInfo({ ...personalInfo, avatarUrl: url });
              }
          } catch (error: any) {
              console.error("Upload failed:", JSON.stringify(error));
              alert(`Failed to upload profile picture: ${error.message || error.error_description || "Unknown error"}`);
          } finally {
              setIsUploading(false);
          }
      }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  const handlePersonalInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      let value: any = e.target.value;
      if (e.target.name === 'programDuration') {
          value = value ? parseInt(value) : null;
      }
      setTempPersonalInfo({ ...tempPersonalInfo, [e.target.name]: value });
  };
  
  const handleEmergencyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setTempEmergencyContact({ ...tempEmergencyContact, [e.target.name]: e.target.value });
  };

  const savePersonalInfo = async () => {
      try {
        const updatedInfo = { ...tempPersonalInfo };
        if (updatedInfo.ckdStage && (!updatedInfo.onboardingDate || updatedInfo.ckdStage !== personalInfo.ckdStage)) {
             updatedInfo.onboardingDate = new Date().toISOString();
        }

        await db.savePersonalInfo(updatedInfo);
        setPersonalInfo(updatedInfo); 
        setIsEditingPersonalInfo(false);
        alert("Profile updated successfully!");
      } catch (error) {
        console.error("Failed to update profile:", JSON.stringify(error));
        alert("Failed to update profile. Please try again.");
      }
  };
  
  const saveEmergencyContact = () => {
      setEmergencyContact(tempEmergencyContact);
      setIsEditingEmergency(false);
  };

  const handleSignOut = async () => {
    if (window.confirm("Are you sure you want to sign out?")) {
        const { error } = await supabase.auth.signOut();
        if (error) {
            alert(`Error signing out: ${error.message}`);
        } else {
            db.clearAllData();
            window.location.href = "https://kidneyplusbynephroplus-231544693385.us-west1.run.app";
        }
    }
  };

  const calculateAge = (dob: string | null) => {
      if (!dob) return 'Not set';
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      return age + ' years';
  };

  return (
    <div className="p-4">
      <header className="flex items-center mb-6">
        <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
            <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">My Profile</h1>
      </header>
      
      <div className="space-y-8">
        {/* Profile Header */}
        <div className="flex flex-col items-center space-y-4">
            <div className="relative">
                <div className="w-28 h-28 bg-primary-lighter rounded-full flex items-center justify-center overflow-hidden relative">
                    {isUploading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                            <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                        </div>
                    )}
                    {profilePicture ? (
                        <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <UserIcon className="w-20 h-20 text-primary-light" />
                    )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleProfilePictureChange}
                  className="hidden" 
                  accept="image/*"
                />
                <button onClick={triggerFileSelect} className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary-dark transition-transform hover:scale-110">
                    <CameraIcon className="w-5 h-5"/>
                </button>
            </div>
            <div>
                <h2 className="text-xl font-bold text-text-primary text-center">{personalInfo.fullName || 'Your Name'}</h2>
                <p className="text-sm text-text-secondary text-center">{personalInfo.email}</p>
            </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
                <h3 className="font-semibold text-text-primary">Personal Information</h3>
                {!isEditingPersonalInfo && (
                    <button onClick={() => { setIsEditingPersonalInfo(true); setTempPersonalInfo(personalInfo); }} className="text-sm font-medium text-primary hover:underline">Edit</button>
                )}
            </div>
            {isEditingPersonalInfo ? (
                <div className="space-y-4">
                    <EditInfoRow icon={<UserIcon />} label="Full Name" name="fullName" value={tempPersonalInfo.fullName || ''} onChange={handlePersonalInfoChange} />
                    <EditInfoRow icon={<MailIcon />} label="Email Address" name="email" value={tempPersonalInfo.email} type="email" onChange={() => {}} disabled helpText="Email cannot be changed here as it's linked to your account." />
                    <EditInfoRow icon={<PhoneIcon />} label="Phone Number" name="phone" value={tempPersonalInfo.phone} type="tel" onChange={() => {}} disabled helpText="Phone number cannot be changed here." />
                    <EditInfoRow icon={<LocationIcon />} label="Location" name="location" value={tempPersonalInfo.location || ''} onChange={handlePersonalInfoChange} />
                    <EditInfoRow icon={<UsersIcon />} label="Gender" name="gender" value={tempPersonalInfo.gender || ''} onChange={handlePersonalInfoChange}>
                         <select 
                            id="gender"
                            name="gender"
                            value={tempPersonalInfo.gender || ''}
                            onChange={handlePersonalInfoChange}
                            className="w-full p-1 border-b text-sm font-medium text-gray-900 focus:outline-none focus:border-primary bg-transparent"
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </EditInfoRow>
                    <EditInfoRow icon={<CakeIcon />} label="Date of Birth" name="dob" value={tempPersonalInfo.dob || ''} type="date" onChange={handlePersonalInfoChange} helpText={tempPersonalInfo.dob ? `Age: ${calculateAge(tempPersonalInfo.dob)}` : ''} />
                    <EditInfoRow icon={<StethoscopeIcon />} label="CKD Stage" name="ckdStage" value={tempPersonalInfo.ckdStage || ''} onChange={handlePersonalInfoChange}>
                         <select 
                            id="ckdStage"
                            name="ckdStage"
                            value={tempPersonalInfo.ckdStage || ''}
                            onChange={handlePersonalInfoChange}
                            className="w-full p-1 border-b text-sm font-medium text-gray-900 focus:outline-none focus:border-primary bg-transparent"
                        >
                            <option value="">Select Stage</option>
                            <option value="1">Stage 1</option>
                            <option value="2">Stage 2</option>
                            <option value="3">Stage 3</option>
                            <option value="4">Stage 4</option>
                        </select>
                    </EditInfoRow>
                    <EditInfoRow icon={<CalendarIcon />} label="Program Duration" name="programDuration" value={tempPersonalInfo.programDuration?.toString() || ''} onChange={handlePersonalInfoChange}>
                         <select 
                            id="programDuration"
                            name="programDuration"
                            value={tempPersonalInfo.programDuration || ''}
                            onChange={handlePersonalInfoChange}
                            className="w-full p-1 border-b text-sm font-medium text-gray-900 focus:outline-none focus:border-primary bg-transparent"
                        >
                            <option value="">Select Duration</option>
                            <option value="6">6 Months</option>
                            <option value="12">12 Months</option>
                        </select>
                    </EditInfoRow>
                    <div className="flex space-x-2 pt-4">
                        <button onClick={() => setIsEditingPersonalInfo(false)} className="flex-1 bg-gray-200 text-text-primary font-bold py-2 px-4 rounded-lg text-sm hover:bg-gray-300 transition-colors">Cancel</button>
                        <button onClick={savePersonalInfo} className="flex-1 bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">Save</button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <InfoRow icon={<UserIcon />} label="Full Name" value={personalInfo.fullName || 'Not set'} />
                    <InfoRow icon={<MailIcon />} label="Email Address" value={personalInfo.email} />
                    <InfoRow icon={<PhoneIcon />} label="Phone Number" value={personalInfo.phone} />
                    <InfoRow icon={<LocationIcon />} label="Location" value={personalInfo.location || 'Not set'} />
                    <InfoRow icon={<UsersIcon />} label="Gender" value={personalInfo.gender || 'Not set'} />
                    <InfoRow icon={<CakeIcon />} label="Date of Birth" value={personalInfo.dob ? `${new Date(personalInfo.dob).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })} (${calculateAge(personalInfo.dob)})` : 'Not set'} />
                     <InfoRow icon={<StethoscopeIcon />} label="CKD Stage" value={personalInfo.ckdStage ? `Stage ${personalInfo.ckdStage}` : 'Not Specified'} />
                     <InfoRow icon={<CalendarIcon />} label="Program Duration" value={personalInfo.programDuration ? `${personalInfo.programDuration} Months` : 'Not Selected'} />
                </div>
            )}
        </div>

        {/* Emergency Contact */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
                <h3 className="font-semibold text-text-primary">Emergency Contact</h3>
                {!isEditingEmergency && (
                     <button onClick={() => { setIsEditingEmergency(true); setTempEmergencyContact(emergencyContact); }} className="text-sm font-medium text-primary hover:underline">Edit</button>
                )}
            </div>
            {isEditingEmergency ? (
                 <div className="space-y-4">
                    <EditInfoRow icon={<UserIcon />} label="Contact Name" name="name" value={tempEmergencyContact.name} onChange={handleEmergencyChange} />
                    <EditInfoRow icon={<PhoneIcon />} label="Contact Number" name="phone" value={tempEmergencyContact.phone} type="tel" onChange={handleEmergencyChange} />
                    <div className="flex space-x-2 pt-4">
                        <button onClick={() => setIsEditingEmergency(false)} className="flex-1 bg-gray-200 text-text-primary font-bold py-2 px-4 rounded-lg text-sm hover:bg-gray-300 transition-colors">Cancel</button>
                        <button onClick={saveEmergencyContact} className="flex-1 bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">Save</button>
                    </div>
                 </div>
            ) : (
                <div className="space-y-4">
                    <InfoRow icon={<UserIcon />} label="Contact Name" value={emergencyContact.name} />
                    <InfoRow icon={<PhoneIcon />} label="Contact Number" value={emergencyContact.phone} />
                </div>
            )}
        </div>
        
        {/* Settings */}
        <div className="bg-white rounded-lg shadow-sm">
            <SettingsRow icon={<ShieldIcon />} label="Privacy & Security" />
            <SettingsRow icon={<SupportIcon />} label="Help & Support" />
        </div>

        {/* Sign Out */}
        <div>
            <button onClick={handleSignOut} className="w-full flex items-center justify-center space-x-2 text-left p-3 text-accent font-bold rounded-lg hover:bg-accent-light transition-colors">
                <LogoutIcon className="w-6 h-6" />
                <span>Sign Out</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
