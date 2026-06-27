/******************************************************************************
 *
 * CamperPower Pro
 * calculations.js
 * Version 0.1
 *
 * Shared calculation engine
 *
 ******************************************************************************/

"use strict";

const Calculations = {

    /*===========================================================
      CONSTANTS
    ===========================================================*/

    batteryEfficiency: 0.95,

    inverterEfficiency: 0.90,

    solarEfficiency: 0.80,

    leadAcidUsable: 0.50,

    agmUsable: 0.80,

    lithiumUsable: 1.00,

    gelUsable: 0.70,

    peukertExponent: 1.15,



    /*===========================================================
      Round Number
    ===========================================================*/

    round(value, decimals = 2) {

        return Number(value.toFixed(decimals));

    },



    /*===========================================================
      Battery Energy (Wh)
    ===========================================================*/

    batteryEnergy(ah, volts = 12) {

        return ah * volts;

    },



    /*===========================================================
      Usable Battery
    ===========================================================*/

    usableBatteryWh(ah, volts, chemistry) {

        let factor = this.leadAcidUsable;

        chemistry = chemistry.toLowerCase();

        switch (chemistry) {

            case "agm":
                factor = this.agmUsable;
                break;

            case "gel":
                factor = this.gelUsable;
                break;

            case "lifepo4":
            case "lithium":
                factor = this.lithiumUsable;
                break;

            case "lead":
            default:
                factor = this.leadAcidUsable;

        }

        return this.batteryEnergy(ah, volts) * factor;

    },



    /*===========================================================
      Appliance Consumption
    ===========================================================*/

    applianceWh(watts, hours) {

        return watts * hours;

    },



    /*===========================================================
      Appliance Current
    ===========================================================*/

    applianceCurrent(watts, volts = 12) {

        return watts / volts;

    },



    /*===========================================================
      Total Daily Consumption
    ===========================================================*/

    totalConsumption(appliances) {

        let total = 0;

        appliances.forEach(item => {

            const watts = Number(item.watts || 0);

            const hours = Number(item.hours || 0);

            const duty = Number(item.duty || 100);

            const qty = Number(item.quantity || 1);

            total +=
                watts *
                hours *
                qty *
                (duty / 100);

        });

        return total;

    },



    /*===========================================================
      Solar Generation
    ===========================================================*/

    solarGeneration(panelWatts, sunHours) {

        return panelWatts *
               sunHours *
               this.solarEfficiency;

    },



    /*===========================================================
      Alternator Charging
    ===========================================================*/

    alternatorGeneration(amps, volts, hours) {

        return amps *
               volts *
               hours *
               this.batteryEfficiency;

    },



    /*===========================================================
      Mains Charger
    ===========================================================*/

    chargerGeneration(amps, volts, hours) {

        return amps *
               volts *
               hours *
               this.batteryEfficiency;

    },



    /*===========================================================
      Net Daily Energy
    ===========================================================*/

    netDailyEnergy(usageWh,
                   solarWh,
                   alternatorWh = 0,
                   chargerWh = 0) {

        return usageWh -
               solarWh -
               alternatorWh -
               chargerWh;

    },



    /*===========================================================
      Runtime
    ===========================================================*/

    runtime(usableWh, dailyUsageWh) {

        if (dailyUsageWh <= 0) {

            return {

                hours: Infinity,

                days: Infinity,

                warning: ""

            };

        }

        const days = usableWh / dailyUsageWh;

        return {

            days: this.round(days),

            hours: this.round(days * 24),

            warning: days < 1
                ? "Battery capacity may be too small."
                : ""

        };

    },



    /*===========================================================
      Battery Percentage
    ===========================================================*/

    batteryPercent(remainingWh,
                   usableWh) {

        if (usableWh <= 0)
            return 0;

        let p =
            (remainingWh / usableWh) * 100;

        p = Math.max(0, Math.min(100, p));

        return this.round(p);

    },



    /*===========================================================
      Estimate Battery Voltage
    ===========================================================*/

    batteryVoltage(percent,
                   chemistry = "agm") {

        chemistry =
            chemistry.toLowerCase();

        if (chemistry === "lifepo4" ||
            chemistry === "lithium") {

            return this.round(
                12.8 +
                ((percent / 100) * 0.7)
            );

        }

        return this.round(
            11.8 +
            ((percent / 100) * 0.9)
        );

    },



    /*===========================================================
      Battery Age Factor
    ===========================================================*/

    batteryAgeFactor(years) {

        if (years <= 0)
            return 1;

        let factor =
            1 - (years * 0.04);

        if (factor < 0.60)
            factor = 0.60;

        return factor;

    },



    /*===========================================================
      Temperature Correction
    ===========================================================*/

    temperatureFactor(tempC) {

        if (tempC >= 25)
            return 1;

        let loss =
            (25 - tempC) * 0.005;

        return Math.max(
            0.75,
            1 - loss
        );

    },



    /*===========================================================
      Complete Runtime Calculation
    ===========================================================*/

    calculateRuntime(options) {

        const usableWh =
            this.usableBatteryWh(
                options.ah,
                options.volts,
                options.chemistry
            ) *
            this.batteryAgeFactor(options.age) *
            this.temperatureFactor(options.temperature);

        const usageWh =
            this.totalConsumption(
                options.appliances
            );

        const solarWh =
            this.solarGeneration(
                options.solarWatts,
                options.sunHours
            );

        const alternatorWh =
            this.alternatorGeneration(
                options.alternatorAmps,
                options.volts,
                options.driveHours
            );

        const chargerWh =
            this.chargerGeneration(
                options.chargerAmps,
                options.volts,
                options.chargeHours
            );

        const net =
            this.netDailyEnergy(
                usageWh,
                solarWh,
                alternatorWh,
                chargerWh
            );

        const runtime =
            this.runtime(
                usableWh,
                net
            );

        return {

            usableWh:
                this.round(usableWh),

            dailyUsageWh:
                this.round(usageWh),

            solarWh:
                this.round(solarWh),

            alternatorWh:
                this.round(alternatorWh),

            chargerWh:
                this.round(chargerWh),

            netDailyWh:
                this.round(net),

            runtimeDays:
                runtime.days,

            runtimeHours:
                runtime.hours,

            batteryPercent:
                this.batteryPercent(
                    usableWh,
                    usableWh
                ),

            estimatedVoltage:
                this.batteryVoltage(
                    100,
                    options.chemistry
                ),

            warning:
                runtime.warning

        };

    

},

/*===========================================================
    PEUKERT EFFECT
===========================================================*/

calculatePeukert(amps, batteryAh, exponent = 1.15) {

    if (amps <= 0)
        return batteryAh;

    return batteryAh / Math.pow(amps, exponent - 1);

},

/*===========================================================
    CHARGE TIME
===========================================================*/

chargeTime(batteryAh, currentPercent, chargerAmps) {

    const remainingAh =
        batteryAh * ((100 - currentPercent) / 100);

    if (chargerAmps <= 0)
        return 0;

    return this.round(remainingAh / chargerAmps);

},

/*===========================================================
    INVERTER INPUT CURRENT
===========================================================*/

inverterCurrent(watts, volts = 12, efficiency = 0.90) {

    return this.round(
        watts / (volts * efficiency)
    );

},

/*===========================================================
    VOLTAGE DROP
===========================================================*/

voltageDrop(current, cableLength, cableArea) {

    const resistivity = 0.0175;

    return this.round(

        (2 * cableLength * current * resistivity)

        / cableArea

    );

},

/*===========================================================
    FUSE SIZE
===========================================================*/

fuseSize(current) {

    return Math.ceil(current * 1.25);

},

/*===========================================================
    SIMPLE CABLE SIZE
===========================================================*/

cableSize(current) {

    if (current <= 10) return 1.5;

    if (current <= 20) return 2.5;

    if (current <= 30) return 4;

    if (current <= 40) return 6;

    if (current <= 60) return 10;

    if (current <= 80) return 16;

    if (current <= 120) return 25;

    if (current <= 180) return 35;

    return 50;

},

/*===========================================================
    BATTERY STATE OF CHARGE
===========================================================*/

batterySOC(voltage, chemistry = "agm") {

    chemistry = chemistry.toLowerCase();

    if (chemistry === "lifepo4") {

        if (voltage >= 13.4) return 100;
        if (voltage >= 13.2) return 90;
        if (voltage >= 13.1) return 80;
        if (voltage >= 13.0) return 70;
        if (voltage >= 12.9) return 60;
        if (voltage >= 12.8) return 50;
        if (voltage >= 12.5) return 25;

        return 10;

    }

    if (voltage >= 12.73) return 100;
    if (voltage >= 12.62) return 90;
    if (voltage >= 12.50) return 80;
    if (voltage >= 12.37) return 70;
    if (voltage >= 12.24) return 60;
    if (voltage >= 12.10) return 50;
    if (voltage >= 11.96) return 40;
    if (voltage >= 11.81) return 30;
    if (voltage >= 11.66) return 20;
    if (voltage >= 11.51) return 10;

    return 0;

},

/*===========================================================
    RECOMMENDED BATTERY SIZE
===========================================================*/

recommendedBattery(dailyWh, volts = 12, chemistry = "AGM") {

    let usable = 0.5;

    if (chemistry.toLowerCase() === "lifepo4")
        usable = 1;

    if (chemistry.toLowerCase() === "agm")
        usable = 0.8;

    return Math.ceil(

        dailyWh /

        volts /

        usable

    );

},

/*===========================================================
    RECOMMENDED SOLAR
===========================================================*/

recommendedSolar(dailyWh, sunHours = 5) {

    return Math.ceil(

        dailyWh /

        sunHours /

        this.solarEfficiency

    );

},

/*===========================================================
    BATTERY REMAINING
===========================================================*/

remainingBattery(usableWh, usedWh) {

    let remaining = usableWh - usedWh;

    if (remaining < 0)
        remaining = 0;

    return remaining;

},

/*===========================================================
    HOURS TO EMPTY
===========================================================*/

hoursRemaining(remainingWh, loadWatts) {

    if (loadWatts <= 0)
        return 999;

    return this.round(
        remainingWh / loadWatts
    );

}

};