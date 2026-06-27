/******************************************************************************
 * CamperPower Pro
 * storage.js
 * Version 1.0 - Part 1
 *
 * Handles:
 *  - Application settings
 *  - Vehicle profiles
 *  - Local Storage access
 *  - Default data creation
 ******************************************************************************/

"use strict";

class StorageManager {

    constructor() {

        this.keys = {
            settings: "cpp_settings",
            profiles: "cpp_profiles",
            currentProfile: "cpp_current_profile",
            calculations: "cpp_calculations",
            version: "cpp_version"
        };

        this.version = "1.0.0";
    }

    /* ==========================================================
       Generic Local Storage
    ========================================================== */

    save(key, value) {

        try {

            localStorage.setItem(key, JSON.stringify(value));
            return true;

        }
        catch (err) {

            console.error("Save Error:", err);
            return false;

        }

    }

    load(key, defaultValue = null) {

        try {

            const value = localStorage.getItem(key);

            if (value === null)
                return defaultValue;

            return JSON.parse(value);

        }
        catch (err) {

            console.error("Load Error:", err);

            return defaultValue;

        }

    }

    remove(key) {

        localStorage.removeItem(key);

    }

    clearAll() {

        localStorage.clear();

    }

    /* ==========================================================
       SETTINGS
    ========================================================== */

    loadSettings() {

        let settings = this.load(this.keys.settings);

        if (!settings) {

            settings = {

                theme: "light",

                units: "metric",

                voltage: 12,

                language: "en",

                autoSave: true,

                animations: true,

                showTips: true

            };

            this.saveSettings(settings);

        }

        return settings;

    }

    saveSettings(settings) {

        return this.save(this.keys.settings, settings);

    }

    /* ==========================================================
       DEFAULT PROFILE
    ========================================================== */

    createDefaultProfile() {

        return {

            id: crypto.randomUUID(),

            name: "My Camper",

            battery: {

                chemistry: "AGM",

                voltage: 12,

                capacityAh: 110,

                quantity: 1,

                ageYears: 0,

                maxDischarge: 0.5

            },

            solar: {

                watts: 100,

                controller: "MPPT",

                efficiency: 0.95

            },

            alternator: {

                enabled: true,

                current: 40,

                hoursPerDay: 1.5

            },

            charger: {

                enabled: false,

                amps: 20

            },

            inverter: {

                watts: 600,

                efficiency: 0.90

            },

            appliances: []

        };

    }

    /* ==========================================================
       PROFILES
    ========================================================== */

    getProfiles() {

        let profiles = this.load(this.keys.profiles);

        if (!profiles) {

            profiles = [];

            const defaultProfile = this.createDefaultProfile();

            profiles.push(defaultProfile);

            this.saveProfiles(profiles);

            this.setCurrentProfile(defaultProfile.id);

        }

        return profiles;

    }

    saveProfiles(profiles) {

        return this.save(this.keys.profiles, profiles);

    }

    getCurrentProfileID() {

        return this.load(this.keys.currentProfile);

    }

    setCurrentProfile(id) {

        this.save(this.keys.currentProfile, id);

    }

    getCurrentProfile() {

        const id = this.getCurrentProfileID();

        const profiles = this.getProfiles();

        for (const profile of profiles) {

            if (profile.id === id)
                return profile;

        }

        return profiles[0];

    }

    saveCurrentProfile(profile) {

        const profiles = this.getProfiles();

        const index = profiles.findIndex(p => p.id === profile.id);

        if (index >= 0)
            profiles[index] = profile;
        else
            profiles.push(profile);

        this.saveProfiles(profiles);

        this.setCurrentProfile(profile.id);

    }

    deleteProfile(id) {

        let profiles = this.getProfiles();

        profiles = profiles.filter(p => p.id !== id);

        if (profiles.length === 0)
            profiles.push(this.createDefaultProfile());

        this.saveProfiles(profiles);

        this.setCurrentProfile(profiles[0].id);

    }

    duplicateProfile(id) {

        const profiles = this.getProfiles();

        const profile = profiles.find(p => p.id === id);

        if (!profile)
            return null;

        const copy = structuredClone(profile);

        copy.id = crypto.randomUUID();

        copy.name += " Copy";

        profiles.push(copy);

        this.saveProfiles(profiles);

        return copy;

    }

}

/* ==========================================================
   Create Global Storage Object
========================================================== */

const Storage = new StorageManager();

Storage.initialise();
    /* ==========================================================
       APPLIANCE STORAGE
    ========================================================== */

    getAppliances() {

        const profile = this.getCurrentProfile();

        if (!profile.appliances)
            profile.appliances = [];

        return profile.appliances;

    }

    saveAppliances(appliances) {

        const profile = this.getCurrentProfile();

        profile.appliances = appliances;

        this.saveCurrentProfile(profile);

    }

    addAppliance(appliance) {

        const appliances = this.getAppliances();

        appliance.id = crypto.randomUUID();

        appliances.push(appliance);

        this.saveAppliances(appliances);

        return appliance;

    }

    updateAppliance(id, updatedValues) {

        const appliances = this.getAppliances();

        const appliance = appliances.find(a => a.id === id);

        if (!appliance)
            return false;

        Object.assign(appliance, updatedValues);

        this.saveAppliances(appliances);

        return true;

    }

    removeAppliance(id) {

        let appliances = this.getAppliances();

        appliances = appliances.filter(a => a.id !== id);

        this.saveAppliances(appliances);

    }

    clearAppliances() {

        this.saveAppliances([]);

    }

    /* ==========================================================
       SAVED CALCULATIONS
    ========================================================== */

    getSavedCalculations() {

        return this.load(this.keys.calculations, []);

    }

    saveCalculation(result) {

        const calculations = this.getSavedCalculations();

        calculations.unshift({

            id: crypto.randomUUID(),

            date: new Date().toISOString(),

            result: result

        });

        if (calculations.length > 100)
            calculations.length = 100;

        this.save(this.keys.calculations, calculations);

    }

    clearCalculations() {

        this.save(this.keys.calculations, []);

    }

    /* ==========================================================
       IMPORT / EXPORT
    ========================================================== */

    exportProfiles() {

        return JSON.stringify({

            version: this.version,

            exported: new Date().toISOString(),

            profiles: this.getProfiles()

        }, null, 4);

    }

    importProfiles(jsonText) {

        try {

            const imported = JSON.parse(jsonText);

            if (!imported.profiles)
                throw "No profiles found.";

            this.saveProfiles(imported.profiles);

            if (imported.profiles.length > 0)
                this.setCurrentProfile(imported.profiles[0].id);

            return true;

        }
        catch (err) {

            console.error(err);

            return false;

        }

    }

    downloadProfiles() {

        const json = this.exportProfiles();

        const blob = new Blob(
            [json],
            {type:"application/json"}
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = "CamperPowerProfiles.json";

        a.click();

        URL.revokeObjectURL(url);

    }

    /* ==========================================================
       BACKUP
    ========================================================== */

    createBackup() {

        const backup = {

            version: this.version,

            created: new Date().toISOString(),

            settings: this.loadSettings(),

            profiles: this.getProfiles(),

            calculations: this.getSavedCalculations()

        };

        this.save("cpp_backup", backup);

    }

    restoreBackup() {

        const backup = this.load("cpp_backup");

        if (!backup)
            return false;

        this.saveSettings(backup.settings);

        this.saveProfiles(backup.profiles);

        this.save(
            this.keys.calculations,
            backup.calculations
        );

        return true;

    }

    /* ==========================================================
       STORAGE INFORMATION
    ========================================================== */

    getStorageStatistics() {

        let bytes = 0;

        for (let key in localStorage) {

            if (localStorage.hasOwnProperty(key)) {

                const value = localStorage.getItem(key);

                bytes += key.length;
                bytes += value.length;

            }

        }

        return {

            keys: localStorage.length,

            bytes: bytes,

            kilobytes: (bytes / 1024).toFixed(2),

            megabytes: (bytes / 1024 / 1024).toFixed(3)

        };

    }

    /* ==========================================================
       RESET
    ========================================================== */

    factoryReset() {

        this.clearAll();

        this.loadSettings();

        this.getProfiles();

    }

    /* ==========================================================
       VERSION
    ========================================================== */

    saveVersion() {

        this.save(
            this.keys.version,
            this.version
        );

    }

    getVersion() {

        return this.load(
            this.keys.version,
            this.version
        );

    }

    /* ==========================================================
       DATA VALIDATION
    ========================================================== */

    validateProfile(profile) {

        if (!profile)
            return false;

        if (!profile.name)
            return false;

        if (!profile.battery)
            return false;

        if (!profile.solar)
            return false;

        if (!profile.inverter)
            return false;

        return true;

    }

    validateProfiles() {

        const profiles = this.getProfiles();

        return profiles.every(p => this.validateProfile(p));

    }
        /* ==========================================================
       RECENT FILES
    ========================================================== */

    addRecentCalculation(summary) {

        let recent = this.load("cpp_recent", []);

        recent.unshift({

            id: crypto.randomUUID(),

            date: new Date().toISOString(),

            summary: summary

        });

        if (recent.length > 20)
            recent.length = 20;

        this.save("cpp_recent", recent);

    }

    getRecentCalculations() {

        return this.load("cpp_recent", []);

    }

    /* ==========================================================
       USER NOTES
    ========================================================== */

    saveNotes(text) {

        this.save("cpp_notes", text);

    }

    loadNotes() {

        return this.load("cpp_notes", "");

    }

    /* ==========================================================
       LAST SESSION
    ========================================================== */

    saveLastPage(page) {

        this.save("cpp_last_page", page);

    }

    getLastPage() {

        return this.load("cpp_last_page", "dashboard");

    }

    saveWindowState(state) {

        this.save("cpp_window_state", state);

    }

    getWindowState() {

        return this.load("cpp_window_state", {});

    }

    /* ==========================================================
       PROFILE SEARCH
    ========================================================== */

    findProfileByName(name) {

        const profiles = this.getProfiles();

        return profiles.find(
            p => p.name.toLowerCase() === name.toLowerCase()
        );

    }

    profileExists(name) {

        return this.findProfileByName(name) !== undefined;

    }

    renameProfile(id, newName) {

        const profiles = this.getProfiles();

        const profile = profiles.find(
            p => p.id === id
        );

        if (!profile)
            return false;

        profile.name = newName.trim();

        this.saveProfiles(profiles);

        return true;

    }

    /* ==========================================================
       PROFILE STATISTICS
    ========================================================== */

    getProfileStatistics() {

        const profiles = this.getProfiles();

        let batteries = 0;
        let solar = 0;
        let appliances = 0;

        profiles.forEach(profile => {

            if (profile.battery)
                batteries++;

            if (profile.solar)
                solar += profile.solar.watts || 0;

            appliances +=
                profile.appliances
                    ? profile.appliances.length
                    : 0;

        });

        return {

            profileCount: profiles.length,

            averageSolar:

                profiles.length === 0
                    ? 0
                    : (solar / profiles.length).toFixed(0),

            totalAppliances: appliances,

            batteriesConfigured: batteries

        };

    }

    /* ==========================================================
       DATABASE EXPORT
    ========================================================== */

    exportDatabase() {

        return {

            version: this.version,

            exported: new Date().toISOString(),

            settings: this.loadSettings(),

            profiles: this.getProfiles(),

            calculations: this.getSavedCalculations(),

            notes: this.loadNotes(),

            recent: this.getRecentCalculations()

        };

    }

    importDatabase(database) {

        if (!database)
            return false;

        try {

            if (database.settings)
                this.saveSettings(database.settings);

            if (database.profiles)
                this.saveProfiles(database.profiles);

            if (database.calculations)
                this.save(
                    this.keys.calculations,
                    database.calculations
                );

            if (database.notes)
                this.saveNotes(database.notes);

            if (database.recent)
                this.save(
                    "cpp_recent",
                    database.recent
                );

            return true;

        }
        catch (err) {

            console.error(err);

            return false;

        }

    }

    /* ==========================================================
       DEBUG
    ========================================================== */

    printDatabase() {

        console.group("CamperPower Storage");

        console.log("Settings");
        console.table(this.loadSettings());

        console.log("Profiles");
        console.table(this.getProfiles());

        console.log("Calculations");
        console.table(this.getSavedCalculations());

        console.groupEnd();

    }

    /* ==========================================================
       INITIALISE
    ========================================================== */

    initialise() {

        this.saveVersion();

        this.loadSettings();

        this.getProfiles();

        this.createBackup();

        console.log(
            "Storage Manager initialised."
        );

    }

}