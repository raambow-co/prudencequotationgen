import React, { useState, useEffect } from 'react';
import { calculateSolarMetrics, calculateFinancials, calculateSubsidy } from '../utils/calculations';
import { generateQuotationNumber, formatCurrency } from '../utils/formatters';
import { 
  Save, 
  ArrowLeft, 
  Eye, 
  Zap, 
  User, 
  MapPin, 
  Cpu, 
  IndianRupee, 
  Clock, 
  Sparkles, 
  FileCheck, 
  ShieldCheck, 
  RotateCcw,
  CheckCircle2,
  Building
} from 'lucide-react';
import { defaultCompanyDetails } from '../data/defaultSettings';

export default function QuotationForm({ initialData, settings, onSave, onCancel, onPreview }) {
  const [activeTab, setActiveTab] = useState('customer'); // 'customer', 'technical', 'commercials', 'terms'

  const availableCompanyDetails = (Array.isArray(settings?.companyDetails) && settings.companyDetails.length > 0)
    ? settings.companyDetails
    : defaultCompanyDetails;
  const defaultDetail = availableCompanyDetails.find(d => d.id === settings?.defaultCompanyDetailId) || availableCompanyDetails[0];

  // Initialize Form Data
  const [formData, setFormData] = useState(() => {
    if (initialData) return initialData;

    const defaultKw = 5.0;
    const defaultMetrics = calculateSolarMetrics(defaultKw, settings?.pricing?.defaultTariffPerUnit || 8.5, 550);
    const defaultSubsidy = calculateSubsidy(defaultKw, settings?.pricing?.defaultSubsidyScheme || 'pm-surya-ghar');
    const defaultFin = calculateFinancials({
      capacityKw: defaultKw,
      pricePerKw: settings?.pricing?.defaultRatePerKw || 52000,
      gstRate: settings?.pricing?.defaultGstRate || 13.8,
      subsidyAmount: defaultSubsidy,
      annualSavings: defaultMetrics.annualSavings
    });

    return {
      id: `quote-${Date.now()}`,
      quotationNumber: generateQuotationNumber(),
      date: new Date().toISOString().split('T')[0],
      validityDays: 30,
      status: 'Draft',
      companyDetailId: initialData?.companyDetailId || defaultDetail?.id || 'detail-1',
      company: initialData?.company || defaultDetail,
      authorization: initialData?.authorization || defaultDetail?.authorization || settings?.authorization,
      customer: {
        name: '',
        companyName: '',
        phone: '',
        email: '',
        location: '',
        consumerNumber: '',
        sanctionedLoad: '5 kW',
        gridPhase: '3-Phase',
        roofType: 'RCC Flat Concrete Terrace'
      },
      technical: {
        systemCapacityKw: defaultKw,
        panelBrand: settings?.equipmentCatalog?.panelBrands?.[0]?.name || 'Waaree Solar',
        panelModel: settings?.equipmentCatalog?.panelBrands?.[0]?.model || '550Wp Bi-facial Dual Glass TopCon',
        panelWattage: 550,
        panelCount: defaultMetrics.panelCount,
        inverterBrand: settings?.equipmentCatalog?.inverterBrands?.[0]?.name || 'Sungrow Power',
        inverterModel: settings?.equipmentCatalog?.inverterBrands?.[0]?.model || 'Smart On-Grid Dual MPPT Inverter',
        structureType: settings?.equipmentCatalog?.structureTypes?.[0]?.name || 'Hot-Dip Galvanized Iron (GI) — Elevated 7 to 9 ft',
        cablesAndBOS: settings?.equipmentCatalog?.cableBrands || 'Polycab / Siechem 4 sq.mm TUV Solar Cables',
        monitoring: 'Smart Wi-Fi IoT Cloud Real-time Mobile Application',
        estimatedDailyUnits: defaultMetrics.dailyUnits,
        estimatedAnnualUnits: defaultMetrics.annualUnits,
        estimatedMonthlySavings: defaultMetrics.monthlySavings,
        estimatedAnnualSavings: defaultMetrics.annualSavings,
        roofAreaSqFt: defaultMetrics.roofAreaSqFt,
        co2SavedTonnes: defaultMetrics.annualCo2SavedTonnes
      },
      commercials: {
        ratePerKw: settings?.pricing?.defaultRatePerKw || 52000,
        baseCost: defaultFin.basePrice,
        discount: 0,
        priceAfterDiscount: defaultFin.priceAfterDiscount,
        gstRate: settings?.pricing?.defaultGstRate || 13.8,
        gstAmount: defaultFin.gst,
        totalGrossCost: defaultFin.totalGrossCost,
        subsidyScheme: 'PM Surya Ghar: Muft Bijli Yojana',
        subsidyAmount: defaultSubsidy,
        netPayable: defaultFin.netPayable,
        paybackYears: defaultFin.paybackYears,
        cumulativeSavings25Years: defaultFin.lifetimeSavings25Years
      },
      warranties: { ...(settings?.warranties || settings?.defaultWarranties || {}) },
      paymentMilestones: [...(settings?.paymentMilestones || settings?.defaultPaymentTerms || [])],
      notes: 'Includes turnkey DISCOM Net-Metering facilitation, foundation column civil work, and complimentary solar panel cleaning maintenance kit.',
      preparedBy: 'Prudence Solar Engineering & Sales Team'
    };
  });

  // Track which dropdowns are in "Other / Custom" mode with text input visible
  const [customFields, setCustomFields] = useState(() => {
    const isCustomPanel = initialData?.technical?.panelBrand
      ? !settings?.equipmentCatalog?.panelBrands?.some(b => b.name === initialData.technical.panelBrand)
      : false;
    const isCustomInverter = initialData?.technical?.inverterBrand
      ? !settings?.equipmentCatalog?.inverterBrands?.some(inv => inv.name === initialData.technical.inverterBrand)
      : false;
    const isCustomStructure = initialData?.technical?.structureType
      ? !settings?.equipmentCatalog?.structureTypes?.some(st => (typeof st === 'string' ? st : st.name) === initialData.technical.structureType)
      : false;
    const standardRoofs = [
      'RCC Flat Concrete Terrace',
      'Industrial Trapezoidal Metal Sheet',
      'Slanted Clay / Mangalore Tiled Roof',
      'Elevated Gazebo / Pergola Rooftop'
    ];
    const isCustomRoof = initialData?.customer?.roofType
      ? !standardRoofs.includes(initialData.customer.roofType)
      : false;
    const standardPhases = [
      'Single Phase (1-Phase 230V)',
      '3-Phase (415V LT)',
      '3-Phase (11kV HT)'
    ];
    const isCustomPhase = initialData?.customer?.gridPhase
      ? !standardPhases.includes(initialData.customer.gridPhase)
      : false;
    const standardWattages = [550, 545, 500, 580];
    const isCustomWattage = initialData?.technical?.panelWattage
      ? !standardWattages.includes(initialData.technical.panelWattage)
      : false;
    const standardSubsidies = [
      'PM Surya Ghar: Muft Bijli Yojana',
      'Commercial - Accelerated Depreciation (Tax Benefit 40%)',
      'none'
    ];
    const isCustomSubsidy = initialData?.commercials?.subsidyScheme
      ? !standardSubsidies.includes(initialData.commercials.subsidyScheme)
      : false;

    return {
      panelBrand: isCustomPanel,
      inverterBrand: isCustomInverter,
      structureType: isCustomStructure,
      roofType: isCustomRoof,
      gridPhase: isCustomPhase,
      panelWattage: isCustomWattage,
      subsidyScheme: isCustomSubsidy
    };
  });

  // Recompute automatically when capacity, panel wattage, rate, discount, or subsidy changes
  // PRESERVES EXACT TYPED OR CLICKED CAPACITY IN systemCapacityKw (does NOT forcibly overwrite with actualDcCapacityKw)
  const handleCapacityChange = (kwInput, newWattage = null) => {
    const rawKw = kwInput;
    const numKw = parseFloat(kwInput);
    const isValidNum = !isNaN(numKw) && numKw > 0;
    const wattage = newWattage !== null ? newWattage : (formData.technical.panelWattage || 550);
    
    const validKw = isValidNum ? numKw : 0;
    const metrics = calculateSolarMetrics(validKw, 8.5, wattage);
    const subsidy = calculateSubsidy(validKw, formData.commercials.subsidyScheme);
    
    const fin = calculateFinancials({
      capacityKw: validKw,
      pricePerKw: formData.commercials.ratePerKw,
      gstRate: formData.commercials.gstRate,
      discountAmount: formData.commercials.discount,
      subsidyAmount: subsidy,
      annualSavings: metrics.annualSavings
    });

    setFormData(prev => ({
      ...prev,
      technical: {
        ...prev.technical,
        systemCapacityKw: rawKw,
        actualDcCapacityKw: isValidNum ? metrics.actualDcCapacityKw : 0,
        acInverterCapacityKw: validKw,
        panelWattage: wattage,
        panelCount: isValidNum ? metrics.panelCount : 0,
        estimatedDailyUnits: isValidNum ? metrics.dailyUnits : 0,
        estimatedAnnualUnits: isValidNum ? metrics.annualUnits : 0,
        estimatedMonthlySavings: isValidNum ? metrics.monthlySavings : 0,
        estimatedAnnualSavings: isValidNum ? metrics.annualSavings : 0,
        roofAreaSqFt: isValidNum ? metrics.roofAreaSqFt : 0,
        co2SavedTonnes: isValidNum ? metrics.annualCo2SavedTonnes : 0
      },
      commercials: {
        ...prev.commercials,
        baseCost: fin.basePrice,
        priceAfterDiscount: fin.priceAfterDiscount,
        gstAmount: fin.gst,
        totalGrossCost: fin.totalGrossCost,
        subsidyAmount: subsidy,
        netPayable: fin.netPayable,
        paybackYears: fin.paybackYears,
        gross25YrSavings: fin.gross25YrSavings,
        net25YrProfit: fin.net25YrProfit,
        cumulativeSavings25Years: fin.net25YrProfit
      }
    }));
  };

  // User direct customization of Module Count
  const handlePanelCountChange = (val) => {
    const rawVal = val;
    const count = parseInt(val, 10);
    const wattage = formData.technical.panelWattage || 550;

    if (!isNaN(count) && count > 0) {
      const computedDcKw = Number(((count * wattage) / 1000).toFixed(2));
      const metrics = calculateSolarMetrics(computedDcKw, 8.5, wattage);
      const subsidy = calculateSubsidy(computedDcKw, formData.commercials.subsidyScheme);
      const fin = calculateFinancials({
        capacityKw: computedDcKw,
        pricePerKw: formData.commercials.ratePerKw,
        gstRate: formData.commercials.gstRate,
        discountAmount: formData.commercials.discount,
        subsidyAmount: subsidy,
        annualSavings: metrics.annualSavings
      });

      setFormData(prev => ({
        ...prev,
        technical: {
          ...prev.technical,
          panelCount: rawVal,
          actualDcCapacityKw: computedDcKw,
          estimatedDailyUnits: metrics.dailyUnits,
          estimatedAnnualUnits: metrics.annualUnits,
          estimatedMonthlySavings: metrics.monthlySavings,
          estimatedAnnualSavings: metrics.annualSavings,
          roofAreaSqFt: metrics.roofAreaSqFt,
          co2SavedTonnes: metrics.annualCo2SavedTonnes
        },
        commercials: {
          ...prev.commercials,
          baseCost: fin.basePrice,
          priceAfterDiscount: fin.priceAfterDiscount,
          gstAmount: fin.gst,
          totalGrossCost: fin.totalGrossCost,
          subsidyAmount: subsidy,
          netPayable: fin.netPayable,
          paybackYears: fin.paybackYears,
          gross25YrSavings: fin.gross25YrSavings,
          net25YrProfit: fin.net25YrProfit,
          cumulativeSavings25Years: fin.net25YrProfit
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        technical: {
          ...prev.technical,
          panelCount: rawVal
        }
      }));
    }
  };

  // User direct customization of Exact DC Capacity
  const handleActualDcCapacityChange = (val) => {
    const rawVal = val;
    const dcKw = parseFloat(val);
    const wattage = formData.technical.panelWattage || 550;

    if (!isNaN(dcKw) && dcKw > 0) {
      const computedPanels = Math.max(1, Math.round((dcKw * 1000) / wattage));
      const metrics = calculateSolarMetrics(dcKw, 8.5, wattage);
      const subsidy = calculateSubsidy(dcKw, formData.commercials.subsidyScheme);
      const fin = calculateFinancials({
        capacityKw: dcKw,
        pricePerKw: formData.commercials.ratePerKw,
        gstRate: formData.commercials.gstRate,
        discountAmount: formData.commercials.discount,
        subsidyAmount: subsidy,
        annualSavings: metrics.annualSavings
      });

      setFormData(prev => ({
        ...prev,
        technical: {
          ...prev.technical,
          actualDcCapacityKw: rawVal,
          panelCount: computedPanels,
          estimatedDailyUnits: metrics.dailyUnits,
          estimatedAnnualUnits: metrics.annualUnits,
          estimatedMonthlySavings: metrics.monthlySavings,
          estimatedAnnualSavings: metrics.annualSavings,
          roofAreaSqFt: metrics.roofAreaSqFt,
          co2SavedTonnes: metrics.annualCo2SavedTonnes
        },
        commercials: {
          ...prev.commercials,
          baseCost: fin.basePrice,
          priceAfterDiscount: fin.priceAfterDiscount,
          gstAmount: fin.gst,
          totalGrossCost: fin.totalGrossCost,
          subsidyAmount: subsidy,
          netPayable: fin.netPayable,
          paybackYears: fin.paybackYears,
          gross25YrSavings: fin.gross25YrSavings,
          net25YrProfit: fin.net25YrProfit,
          cumulativeSavings25Years: fin.net25YrProfit
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        technical: {
          ...prev.technical,
          actualDcCapacityKw: rawVal
        }
      }));
    }
  };

  const handleCommercialChange = (field, value) => {
    const updatedCommercials = {
      ...formData.commercials,
      [field]: parseFloat(value) || 0
    };

    const fin = calculateFinancials({
      capacityKw: formData.technical.actualDcCapacityKw || formData.technical.systemCapacityKw,
      pricePerKw: field === 'ratePerKw' ? value : updatedCommercials.ratePerKw,
      discountAmount: field === 'discount' ? value : updatedCommercials.discount,
      gstRate: field === 'gstRate' ? value : updatedCommercials.gstRate,
      subsidyAmount: field === 'subsidyAmount' ? value : updatedCommercials.subsidyAmount,
      annualSavings: formData.technical.estimatedAnnualSavings
    });

    setFormData(prev => ({
      ...prev,
      commercials: {
        ...prev.commercials,
        ...updatedCommercials,
        baseCost: fin.basePrice,
        priceAfterDiscount: fin.priceAfterDiscount,
        gstAmount: fin.gst,
        totalGrossCost: fin.totalGrossCost,
        netPayable: fin.netPayable,
        paybackYears: fin.paybackYears,
        gross25YrSavings: fin.gross25YrSavings,
        net25YrProfit: fin.net25YrProfit,
        cumulativeSavings25Years: fin.net25YrProfit
      }
    }));
  };

  const handleAutoFillSample = () => {
    setFormData(prev => ({
      ...prev,
      customer: {
        name: 'Mr. Srikanth Reddy',
        companyName: 'Reddy Agro Cold Storage & Solar Farms',
        phone: '+91 94401 23456',
        email: 'srikanth.reddy@example.com',
        location: 'Plot #48, Sy No 112, ORR Exit 9, Shamshabad, Hyderabad, Telangana - 501218',
        consumerNumber: 'TSSPDCL-SHB-048291',
        sanctionedLoad: '15 kW',
        gridPhase: '3-Phase (415V LT)',
        roofType: 'RCC Flat Concrete Terrace'
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const quickKwOptions = [3, 4, 5, 6, 8, 10, 15, 20, 25, 50];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Form Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>{initialData ? 'Edit Solar Quotation' : 'Create New Solar Quotation'}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-900 border border-brand-200 font-mono font-bold">
                {formData.quotationNumber}
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Fill in client requirements and technical specifications to generate the 5-page proposal.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onPreview(formData)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <Eye className="w-4 h-4 text-brand-700" />
            <span>Live 5-Page Preview</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-brand-900 hover:bg-brand-800 shadow-sm transition-colors"
          >
            <Save className="w-4 h-4 text-white" />
            <span>Save & Generate Proposal</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form Left (8 cols) + Live Summary Card Right (4 cols) */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Navigation Tabs with 4-Color Theme */}
          <div className="bg-white rounded-2xl border border-slate-200 p-1.5 flex gap-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'customer'
                  ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-sm ring-1 ring-brand-800'
                  : 'text-slate-600 hover:text-brand-900 hover:bg-slate-50'
              }`}
            >
              <User className="w-3.5 h-3.5 text-sky-400" />
              <span>1. Client &amp; Site Details</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('technical')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'technical'
                  ? 'bg-gradient-to-r from-sky-700 to-sky-600 text-white shadow-sm ring-1 ring-sky-500'
                  : 'text-slate-600 hover:text-sky-700 hover:bg-slate-50'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-solar-warm" />
              <span>2. System Specs (P2)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('commercials')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'commercials'
                  ? 'bg-gradient-to-r from-amber-600 to-solar-orange text-white shadow-sm ring-1 ring-amber-500'
                  : 'text-slate-600 hover:text-solar-orange hover:bg-slate-50'
              }`}
            >
              <IndianRupee className="w-3.5 h-3.5 text-white" />
              <span>3. Pricing &amp; Subsidy (P3)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'terms'
                  ? 'bg-gradient-to-r from-eco-700 to-eco-600 text-white shadow-sm ring-1 ring-eco-500'
                  : 'text-slate-600 hover:text-eco-700 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-white" />
              <span>4. Milestones &amp; Terms</span>
            </button>
          </div>

          {/* Form Content Cards */}
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-6">
            {/* TAB 1: CUSTOMER & SITE */}
            {activeTab === 'customer' && (
              <div className="space-y-5">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <User className="w-4 h-4 text-brand-700" />
                      <span>Customer &amp; Installation Site Details</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      This information appears on Page 1 (Cover) and official DISCOM documentation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFillSample}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-brand-900 bg-brand-50 hover:bg-brand-100 border border-sky-200 transition-all shadow-2xs hover:scale-105 active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-solar-orange" />
                    <span>Auto-Fill Demo Client</span>
                  </button>
                </div>

                {/* Company Profile / Detail Selection */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-sky-50/30 to-slate-50 border border-slate-200/90 shadow-2xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-brand-900 uppercase tracking-wide flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-brand-700" />
                        Select Issuing Company Entity / Profile
                      </span>
                      <p className="text-[11px] text-slate-500">
                        Choose which company name and credentials will be printed on all 5 proposal pages.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      Active: {formData.company?.name || 'PRUDENCE'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                    {availableCompanyDetails.map((detail) => {
                      const isSelected = (formData.companyDetailId === detail.id) || 
                        (!formData.companyDetailId && detail.id === settings?.defaultCompanyDetailId) ||
                        (formData.company?.name === detail.name);

                      return (
                        <button
                          key={detail.id}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              companyDetailId: detail.id,
                              company: { ...detail },
                              authorization: { ...(detail.authorization || prev.authorization) }
                            }));
                          }}
                          className={`p-3 rounded-xl border-2 text-left transition-all relative ${
                            isSelected
                              ? 'bg-brand-900 text-white border-brand-900 shadow-sm ring-2 ring-brand-500/30'
                              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isSelected ? 'bg-white/20 text-sky-200' : 'bg-brand-50 text-brand-900 border border-sky-200'
                            }`}>
                              {detail.label || 'Detail'}
                            </span>
                            {isSelected && (
                              <span className="flex items-center gap-1 text-[10px] font-bold text-eco-300">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                              </span>
                            )}
                          </div>
                          <p className={`text-xs font-black truncate ${isSelected ? 'text-white' : 'text-brand-900'}`}>
                            {detail.name}
                          </p>
                          <p className={`text-[10.5px] truncate mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                            {detail.legalName}
                          </p>
                          <div className={`mt-2 pt-1.5 border-t text-[10px] flex items-center justify-between ${
                            isSelected ? 'border-white/10 text-slate-300' : 'border-slate-100 text-slate-400'
                          }`}>
                            <span className="font-mono">GST: {detail.gstin || 'N/A'}</span>
                            <span className="truncate max-w-[120px]">{detail.branches?.split('|')[0] || 'Hyderabad'}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mr. Rajesh Varma"
                      value={formData.customer.name}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, name: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Company / Organization Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Varma Agro Industries / Residential"
                      value={formData.customer.companyName}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, companyName: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. +91 98490 12345"
                      value={formData.customer.phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, phone: e.target.value }
                      })}
                      className={`w-full px-3 py-2 text-xs rounded-lg border ${
                        formData.customer.phone && formData.customer.phone.replace(/[\s\-\+]/g, '').replace(/^91/, '').replace(/^0/, '').length !== 10
                          ? 'border-amber-400 bg-amber-50/20'
                          : 'border-slate-300'
                      } focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500`}
                    />
                    {formData.customer.phone && formData.customer.phone.replace(/[\s\-\+]/g, '').replace(/^91/, '').replace(/^0/, '').length !== 10 && (
                      <p className="text-[10px] text-amber-600 mt-1 font-medium">
                        ⚠️ Indian mobile numbers should have 10 digits (currently {formData.customer.phone.replace(/[\s\-\+]/g, '').replace(/^91/, '').replace(/^0/, '').length} digits).
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. client@example.com"
                      value={formData.customer.email}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, email: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Installation Site Address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Plot #112, Road #4, Gachibowli Hills, Hyderabad, Telangana - 500032"
                      value={formData.customer.location}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, location: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Include Plot/Door No., Street, Area, City, and PIN code for DISCOM net-metering feasibility.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Electricity Consumer Service No.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TSSPDCL-04829104"
                      value={formData.customer.consumerNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, consumerNumber: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sanctioned Connected Load
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 10 kW / 15 HP"
                      value={formData.customer.sanctionedLoad}
                      onChange={(e) => setFormData({
                        ...formData,
                        customer: { ...formData.customer, sanctionedLoad: e.target.value }
                      })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Grid Connection Phase
                    </label>
                    <select
                      value={customFields.gridPhase ? '__custom__' : (formData.customer.gridPhase || '3-Phase (415V LT)')}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, gridPhase: true }));
                          const std = ['Single Phase (1-Phase 230V)', '3-Phase (415V LT)', '3-Phase (11kV HT)'];
                          if (std.includes(formData.customer.gridPhase)) {
                            setFormData(prev => ({
                              ...prev,
                              customer: { ...prev.customer, gridPhase: '' }
                            }));
                          }
                        } else {
                          setCustomFields(prev => ({ ...prev, gridPhase: false }));
                          setFormData(prev => ({
                            ...prev,
                            customer: { ...prev.customer, gridPhase: e.target.value }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      <option value="Single Phase (1-Phase 230V)">Single Phase (1-Phase 230V)</option>
                      <option value="3-Phase (415V LT)">3-Phase (415V LT)</option>
                      <option value="3-Phase (11kV HT)">3-Phase (11kV HT)</option>
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.gridPhase && (
                      <input
                        type="text"
                        autoFocus
                        value={formData.customer.gridPhase || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          customer: { ...prev.customer, gridPhase: e.target.value }
                        }))}
                        placeholder="Type grid connection phase..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Terrace / Rooftop Type
                    </label>
                    <select
                      value={customFields.roofType ? '__custom__' : (formData.customer.roofType || 'RCC Flat Concrete Terrace')}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, roofType: true }));
                          const std = [
                            'RCC Flat Concrete Terrace',
                            'Industrial Trapezoidal Metal Sheet',
                            'Slanted Clay / Mangalore Tiled Roof',
                            'Elevated Gazebo / Pergola Rooftop'
                          ];
                          if (std.includes(formData.customer.roofType)) {
                            setFormData(prev => ({
                              ...prev,
                              customer: { ...prev.customer, roofType: '' }
                            }));
                          }
                        } else {
                          setCustomFields(prev => ({ ...prev, roofType: false }));
                          setFormData(prev => ({
                            ...prev,
                            customer: { ...prev.customer, roofType: e.target.value }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      <option value="RCC Flat Concrete Terrace">RCC Flat Concrete Terrace</option>
                      <option value="Industrial Trapezoidal Metal Sheet">Industrial Trapezoidal Metal Sheet</option>
                      <option value="Slanted Clay / Mangalore Tiled Roof">Slanted Clay / Mangalore Tiled Roof</option>
                      <option value="Elevated Gazebo / Pergola Rooftop">Elevated Gazebo / Pergola Rooftop</option>
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.roofType && (
                      <input
                        type="text"
                        autoFocus
                        value={formData.customer.roofType || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          customer: { ...prev.customer, roofType: e.target.value }
                        }))}
                        placeholder="Type terrace / rooftop type..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    )}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveTab('technical')}
                    className="px-4 py-2 bg-brand-900 text-white rounded-lg text-xs font-bold hover:bg-brand-800 transition-colors"
                  >
                    Next: Technical Specifications &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: TECHNICAL SYSTEM SPECS */}
            {activeTab === 'technical' && (
              <div className="space-y-5">
                <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-brand-700" />
                      Solar System Capacity & Hardware Selection (Page 2 Matter)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Select capacity and Tier-1 hardware brands. Calculations update live.
                    </p>
                  </div>
                </div>

                {/* Quick Capacity Pickers */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Quick Preset System Capacity (kWp)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {quickKwOptions.map(kw => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => handleCapacityChange(kw)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          parseFloat(formData.technical.systemCapacityKw) === kw
                            ? 'bg-brand-900 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {kw} kWp
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      System Capacity (kWp) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        max="10000"
                        required
                        value={formData.technical.systemCapacityKw ?? ''}
                        onChange={(e) => handleCapacityChange(e.target.value)}
                        onBlur={() => {
                          const num = parseFloat(formData.technical.systemCapacityKw);
                          if (isNaN(num) || num <= 0) {
                            handleCapacityChange(3);
                          }
                        }}
                        className="w-full px-3 py-2 text-xs font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                      <span className="absolute right-3 top-2 text-xs text-slate-400 font-semibold">kWp</span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Directly editable target kWp (e.g. 3, 5, 120.45)
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Module Rating (Wp)
                    </label>
                    <select
                      value={customFields.panelWattage ? '__custom__' : (formData.technical.panelWattage || 550)}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, panelWattage: true }));
                        } else {
                          setCustomFields(prev => ({ ...prev, panelWattage: false }));
                          const w = parseInt(e.target.value, 10);
                          handleCapacityChange(formData.technical.systemCapacityKw, w);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      <option value={550}>550 Wp (Waaree Arka TOPCon Bifacial)</option>
                      <option value={545}>545 Wp (Adani Mono PERC)</option>
                      <option value={500}>500 Wp (Tata Solar Mono)</option>
                      <option value={580}>580 Wp (Ultra High Yield)</option>
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.panelWattage && (
                      <input
                        type="number"
                        autoFocus
                        step="5"
                        min="100"
                        max="1000"
                        value={formData.technical.panelWattage || ''}
                        onChange={(e) => {
                          const w = parseInt(e.target.value, 10) || 0;
                          handleCapacityChange(formData.technical.systemCapacityKw, w);
                        }}
                        placeholder="Type wattage in Wp..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-bold"
                      />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Exact DC Sizing &amp; Modules
                      </label>
                      <span className="text-[9.5px] font-bold text-eco-700 bg-eco-50 px-1.5 py-0.2 rounded border border-eco-200">
                        Customizable
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Module Count Input */}
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          max="50000"
                          value={formData.technical.panelCount ?? ''}
                          onChange={(e) => handlePanelCountChange(e.target.value)}
                          onBlur={() => {
                            const count = parseInt(formData.technical.panelCount, 10);
                            if (isNaN(count) || count <= 0) {
                              const kw = parseFloat(formData.technical.systemCapacityKw) || 3;
                              const w = formData.technical.panelWattage || 550;
                              handlePanelCountChange(Math.max(1, Math.round((kw * 1000) / w)));
                            }
                          }}
                          className="w-full pl-2.5 pr-14 py-2 text-xs font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
                          placeholder="Modules"
                        />
                        <span className="absolute right-2 top-2 text-[10.5px] text-slate-500 font-semibold pointer-events-none">
                          Modules
                        </span>
                      </div>

                      {/* Exact DC Capacity Input */}
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0.1"
                          max="50000"
                          value={formData.technical.actualDcCapacityKw ?? ''}
                          onChange={(e) => handleActualDcCapacityChange(e.target.value)}
                          onBlur={() => {
                            const dc = parseFloat(formData.technical.actualDcCapacityKw);
                            if (isNaN(dc) || dc <= 0) {
                              const count = parseInt(formData.technical.panelCount, 10) || 6;
                              const w = formData.technical.panelWattage || 550;
                              handleActualDcCapacityChange(Number(((count * w) / 1000).toFixed(2)));
                            }
                          }}
                          className="w-full pl-2.5 pr-16 py-2 text-xs font-bold text-brand-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
                          placeholder="kWp DC"
                        />
                        <span className="absolute right-2 top-2 text-[10.5px] text-brand-900 font-bold pointer-events-none">
                          kWp DC
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {formData.technical.panelCount || 0} × {formData.technical.panelWattage || 550}Wp = {formData.technical.actualDcCapacityKw || 0} kWp DC &bull; Edit modules or kWp directly
                    </span>
                  </div>
                </div>

                {/* Brands Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Solar PV Module Brand
                    </label>
                    <select
                      value={customFields.panelBrand ? '__custom__' : (formData.technical.panelBrand || '')}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, panelBrand: true }));
                          const brandList = settings?.equipmentCatalog?.panelBrands || [];
                          if (brandList.some(b => b.name === formData.technical.panelBrand)) {
                            setFormData(prev => ({
                              ...prev,
                              technical: { ...prev.technical, panelBrand: '', panelModel: '' }
                            }));
                          }
                        } else {
                          setCustomFields(prev => ({ ...prev, panelBrand: false }));
                          const brandObj = settings?.equipmentCatalog?.panelBrands?.find(b => b.name === e.target.value);
                          setFormData(prev => ({
                            ...prev,
                            technical: {
                              ...prev.technical,
                              panelBrand: e.target.value,
                              panelModel: brandObj?.model || prev.technical.panelModel
                            }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      {settings?.equipmentCatalog?.panelBrands?.map(b => (
                        <option key={b.id} value={b.name}>{b.name} &bull; {b.model}</option>
                      ))}
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.panelBrand && (
                      <input
                        type="text"
                        autoFocus
                        value={formData.technical.panelBrand || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          technical: { ...prev.technical, panelBrand: e.target.value, panelModel: e.target.value }
                        }))}
                        placeholder="Type module brand & model..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Solar Inverter Brand &amp; Tech
                    </label>
                    <select
                      value={customFields.inverterBrand ? '__custom__' : (formData.technical.inverterBrand || '')}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, inverterBrand: true }));
                          const invList = settings?.equipmentCatalog?.inverterBrands || [];
                          if (invList.some(inv => inv.name === formData.technical.inverterBrand)) {
                            setFormData(prev => ({
                              ...prev,
                              technical: { ...prev.technical, inverterBrand: '', inverterModel: '' }
                            }));
                          }
                        } else {
                          setCustomFields(prev => ({ ...prev, inverterBrand: false }));
                          const invObj = settings?.equipmentCatalog?.inverterBrands?.find(inv => inv.name === e.target.value);
                          setFormData(prev => ({
                            ...prev,
                            technical: {
                              ...prev.technical,
                              inverterBrand: e.target.value,
                              inverterModel: invObj?.model || prev.technical.inverterModel
                            }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      {settings?.equipmentCatalog?.inverterBrands?.map(inv => (
                        <option key={inv.id} value={inv.name}>{inv.name} &bull; {inv.model}</option>
                      ))}
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.inverterBrand && (
                      <input
                        type="text"
                        autoFocus
                        value={formData.technical.inverterBrand || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          technical: { ...prev.technical, inverterBrand: e.target.value, inverterModel: e.target.value }
                        }))}
                        placeholder="Type solar inverter brand & model..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mounting Structure (MMS)
                    </label>
                    <select
                      value={customFields.structureType ? '__custom__' : (formData.technical.structureType || '')}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setCustomFields(prev => ({ ...prev, structureType: true }));
                          const structList = settings?.equipmentCatalog?.structureTypes || [];
                          if (structList.some(st => (typeof st === 'string' ? st : st.name) === formData.technical.structureType)) {
                            setFormData(prev => ({
                              ...prev,
                              technical: { ...prev.technical, structureType: '' }
                            }));
                          }
                        } else {
                          setCustomFields(prev => ({ ...prev, structureType: false }));
                          setFormData(prev => ({
                            ...prev,
                            technical: { ...prev.technical, structureType: e.target.value }
                          }));
                        }
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    >
                      {(settings?.equipmentCatalog?.structureTypes && settings.equipmentCatalog.structureTypes.length > 0
                        ? settings.equipmentCatalog.structureTypes
                        : [
                            { id: 'gi-elevated', name: 'Hot-Dip Galvanized Iron (GI) — Elevated 7 to 9 ft Roof Clearance (IS 875 Compliant)' },
                            { id: 'alum-flush', name: 'Anodized High-Strength Aluminum — Non-Elevated Flush Mount' },
                            { id: 'tin-shed', name: 'Industrial Metal Sheet / Klip-Lok Bracket System' },
                            { id: 'mono-slope', name: 'Super-Elevated Heavy Duty High-Clearance Gazebo / Pergola Design' }
                          ]
                      ).map(st => {
                        const name = typeof st === 'string' ? st : st.name;
                        const id = typeof st === 'string' ? st : (st.id || name);
                        return <option key={id} value={name}>{name}</option>;
                      })}
                      <option value="__custom__">Other</option>
                    </select>
                    {customFields.structureType && (
                      <input
                        type="text"
                        autoFocus
                        value={formData.technical.structureType || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          technical: { ...prev.technical, structureType: e.target.value }
                        }))}
                        placeholder="Type mounting structure type..."
                        className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    )}
                  </div>
                </div>

                {/* Generation Metrics Overrides */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-slate-800 block mb-2">Estimated Yield Parameters</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Daily Generation (kWh/day)</span>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.technical.estimatedDailyUnits}
                        onChange={(e) => {
                          const daily = parseFloat(e.target.value) || 0;
                          const annual = Math.round(daily * 365);
                          const savings = Math.round(annual * (formData.technical.tariff || 8.5));
                          setFormData({
                            ...formData,
                            technical: { 
                              ...formData.technical, 
                              estimatedDailyUnits: daily,
                              estimatedAnnualUnits: annual,
                              estimatedAnnualSavings: savings,
                              estimatedMonthlySavings: Math.round(savings / 12)
                            }
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Annual Yield (kWh/year)</span>
                      <input
                        type="number"
                        step="1"
                        value={formData.technical.estimatedAnnualUnits}
                        onChange={(e) => {
                          const annual = parseInt(e.target.value, 10) || 0;
                          const daily = Number((annual / 365).toFixed(1));
                          const savings = Math.round(annual * (formData.technical.tariff || 8.5));
                          setFormData({
                            ...formData,
                            technical: { 
                              ...formData.technical, 
                              estimatedAnnualUnits: annual,
                              estimatedDailyUnits: daily,
                              estimatedAnnualSavings: savings,
                              estimatedMonthlySavings: Math.round(savings / 12)
                            }
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Rooftop Area (Sq.Ft)</span>
                      <input
                        type="number"
                        value={formData.technical.roofAreaSqFt}
                        onChange={(e) => setFormData({
                          ...formData,
                          technical: { ...formData.technical, roofAreaSqFt: parseInt(e.target.value, 10) || 0 }
                        })}
                        className="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveTab('customer')}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                  >
                    &larr; Back: Client Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('commercials')}
                    className="px-4 py-2 bg-brand-900 text-white rounded-lg text-xs font-bold hover:bg-brand-800"
                  >
                    Next: Pricing & Subsidy &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: PRICING & SUBSIDY */}
            {activeTab === 'commercials' && (
              <div className="space-y-5">
                <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                      Commercial Pricing, Government Subsidy & Returns (Page 3 Matter)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Configure turnkey rate per kW, tax slab, central subsidies and discounts.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Rate per kW (₹/kWp) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="500"
                        required
                        value={formData.commercials.ratePerKw}
                        onChange={(e) => handleCommercialChange('ratePerKw', e.target.value)}
                        className="w-full px-3 py-2 text-xs font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                      <span className="absolute right-3 top-2 text-xs text-slate-400 font-semibold">₹</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Special Discount (₹)
                    </label>
                    <input
                      type="number"
                      step="500"
                      value={formData.commercials.discount}
                      onChange={(e) => handleCommercialChange('discount', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold text-slate-800 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      GST Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.commercials.gstRate}
                      onChange={(e) => handleCommercialChange('gstRate', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold text-slate-800 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                    <span className="text-[10px] text-slate-400">13.8% standard composite</span>
                  </div>
                </div>

                {/* Subsidy Configuration */}
                <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-solar-orange" />
                      Government Subsidy Scheme & Direct Benefit
                    </span>
                    <span className="text-[10px] text-amber-700 font-semibold">
                      Direct DBT to Client Account
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-amber-900 mb-1">
                        Subsidy Category
                      </label>
                      <select
                        value={customFields.subsidyScheme ? '__custom__' : (formData.commercials.subsidyScheme || 'PM Surya Ghar: Muft Bijli Yojana')}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setCustomFields(prev => ({ ...prev, subsidyScheme: true }));
                            setFormData(prev => ({
                              ...prev,
                              commercials: {
                                ...prev.commercials,
                                subsidyScheme: ''
                              }
                            }));
                          } else {
                            setCustomFields(prev => ({ ...prev, subsidyScheme: false }));
                            const scheme = e.target.value;
                            const sub = calculateSubsidy(formData.technical.systemCapacityKw, scheme);
                            setFormData(prev => ({
                              ...prev,
                              commercials: {
                                ...prev.commercials,
                                subsidyScheme: scheme,
                                subsidyAmount: sub
                              }
                            }));
                            handleCommercialChange('subsidyAmount', sub);
                          }
                        }}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      >
                        <option value="PM Surya Ghar: Muft Bijli Yojana">PM Surya Ghar: Muft Bijli Yojana (Central DBT)</option>
                        <option value="Commercial - Accelerated Depreciation (Tax Benefit 40%)">Commercial / Industrial (Tax Benefit)</option>
                        <option value="none">No Subsidy Applicable</option>
                        <option value="__custom__">Other</option>
                      </select>
                      {customFields.subsidyScheme && (
                        <input
                          type="text"
                          autoFocus
                          value={formData.commercials.subsidyScheme || ''}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            commercials: { ...prev.commercials, subsidyScheme: e.target.value }
                          }))}
                          placeholder="Type subsidy scheme name..."
                          className="w-full mt-1.5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-amber-900 mb-1">
                        Direct Subsidy Amount (₹)
                      </label>
                      <input
                        type="number"
                        step="1000"
                        value={formData.commercials.subsidyAmount}
                        onChange={(e) => handleCommercialChange('subsidyAmount', e.target.value)}
                        className="w-full px-3 py-2 text-xs font-bold text-amber-900 rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      />
                    </div>
                  </div>
                </div>

                {/* Real-time Calculation Breakdown in Form */}
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Base EPC Cost:</span>
                    <span className="font-semibold text-slate-800">{formatCurrency(formData.commercials.baseCost)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST ({formData.commercials.gstRate}%):</span>
                    <span className="font-semibold text-slate-800">{formatCurrency(formData.commercials.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Gross Cost:</span>
                    <span className="font-semibold text-slate-800">{formatCurrency(formData.commercials.totalGrossCost)}</span>
                  </div>
                  <div className="flex justify-between text-amber-700 font-medium">
                    <span>Less Government Subsidy:</span>
                    <span>- {formatCurrency(formData.commercials.subsidyAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-brand-900">
                    <span>Net Effective Customer Investment:</span>
                    <span>{formatCurrency(formData.commercials.netPayable)}</span>
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveTab('technical')}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                  >
                    &larr; Back: Technical Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('terms')}
                    className="px-4 py-2 bg-brand-900 text-white rounded-lg text-xs font-bold hover:bg-brand-800"
                  >
                    Next: Milestones & Terms &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: MILESTONES & TERMS */}
            {activeTab === 'terms' && (
              <div className="space-y-5">
                <div className="border-b border-slate-200 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-brand-700" />
                    Payment Milestones, Proposal Validity & Notes
                  </h3>
                  <p className="text-xs text-slate-500">
                    Commercial milestone schedules and customized quotation notes.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Quotation Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Validity Period (Days)
                    </label>
                    <input
                      type="number"
                      value={formData.validityDays}
                      onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value, 10) || 30 })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Quotation Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Sent">Sent to Client</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved / Confirmed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Special Scope Notes & Commitments (Printed on Proposal)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    placeholder="Enter any custom client scope conditions or inclusions..."
                  />
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveTab('commercials')}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                  >
                    &larr; Back: Pricing
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-brand-900 text-white rounded-lg text-xs font-bold hover:bg-brand-800 shadow-sm flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Quotation & View 5 Pages</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Live Proposal Economics Summary Card */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs sticky top-20 overflow-hidden relative">
            {/* 4-Color Signature Accent Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-900 via-sky-500 via-eco-500 to-solar-orange" />

            <div className="flex items-center justify-between border-b border-slate-200 pb-3 pt-1">
              <span className="text-xs font-black text-brand-900 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-solar-orange" />
                Live Proposal Economics
              </span>
              <span className="px-2 py-0.5 rounded-full bg-eco-50 text-eco-700 border border-eco-200 text-[9.5px] font-bold">
                Auto-Synced
              </span>
            </div>

            {/* Issuing Entity Badge */}
            <div className="mt-3 p-2.5 rounded-xl bg-brand-50/50 border border-sky-200/80 text-xs">
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Issuing Entity ({formData.company?.label || 'Selected'})</span>
              <span className="font-extrabold text-brand-900 block truncate">{formData.company?.name || 'PRUDENCE'}</span>
              <span className="text-[10px] text-slate-600 block truncate">{formData.company?.legalName}</span>
            </div>

            {/* Capacity Highlight Card */}
            <div className="mt-3.5 p-3.5 rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-sky-950 text-white text-center shadow-xs relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-sky-500/10 rounded-full blur-xl pointer-events-none" />
              <p className="text-[10px] uppercase font-black text-sky-300 tracking-wider">System DC Capacity</p>
              <p className="text-3xl font-black text-white tracking-tight mt-0.5">
                {formData.technical.systemCapacityKw} <span className="text-sm font-bold text-sky-200">kWp</span>
              </p>
              <p className="text-[11px] text-slate-300 mt-1 font-medium">
                {formData.technical.panelCount} Solar Modules &bull; {formData.technical.actualDcCapacityKw || formData.technical.systemCapacityKw} kWp DC
              </p>
            </div>

            {/* Financial Highlights */}
            <div className="mt-3.5 space-y-2 text-xs">
              {/* Primary Highlight: Full Turnkey Project Cost */}
              <div className="p-3 bg-gradient-to-r from-brand-900 to-sky-900 text-white rounded-xl shadow-xs">
                <span className="text-[9.5px] uppercase font-black tracking-wider text-sky-200 block">
                  Full Turnkey Project Cost (Inc. Taxes)
                </span>
                <span className="text-2xl font-black tracking-tight block">
                  {formatCurrency(formData.commercials.totalGrossCost)}
                </span>
                <span className="text-[8.5px] text-slate-300">Total gross EPC quotation value</span>
              </div>

              {formData.commercials.subsidyAmount > 0 && (
                <div className="flex justify-between items-center py-1 border-b border-slate-100 text-amber-800 bg-amber-50/60 px-2 rounded-lg">
                  <span className="font-semibold text-[11px]">PM Surya Ghar CFA Subsidy:</span>
                  <span className="font-black text-solar-amber">- {formatCurrency(formData.commercials.subsidyAmount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Net Outlay (Post Subsidy):</span>
                <span className="font-bold text-slate-800">{formatCurrency(formData.commercials.netPayable)}</span>
              </div>

              {/* Annual Savings & Payback Bento */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-eco-50/80 border border-eco-200 rounded-xl p-2 text-eco-950">
                  <span className="text-[9px] uppercase font-bold text-eco-700 block">Est. Annual Savings</span>
                  <span className="font-black text-xs text-eco-700 mt-0.5 block">
                    {formatCurrency(formData.technical.estimatedAnnualSavings)}
                  </span>
                  <span className="text-[7.5px] text-slate-500 block">per year</span>
                </div>

                <div className="bg-solar-subtle border border-solar-border rounded-xl p-2 text-amber-950">
                  <span className="text-[9px] uppercase font-bold text-amber-800 block">Capital Payback</span>
                  <span className="font-black text-xs text-solar-amber mt-0.5 block">
                    {formData.commercials.paybackYears} Years
                  </span>
                  <span className="text-[7.5px] text-eco-700 font-semibold block">Free power after</span>
                </div>
              </div>
            </div>

            {/* 5-Page Overview Pill */}
            <div className="mt-4 pt-3.5 border-t border-slate-200">
              <span className="text-[11px] font-black text-brand-900 block mb-2">Proposal Document Structure:</span>
              <ul className="text-[10px] space-y-1.5 text-slate-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-900" />
                  <span><strong>Page 1:</strong> Cover &amp; Executive Summary</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  <span><strong>Page 2:</strong> System Specs &amp; Bill of Materials</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-solar-orange" />
                  <span><strong>Page 3:</strong> Commercials &amp; Milestone Schedule</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-eco-600" />
                  <span><strong>Page 4:</strong> Portfolio Showcase &amp; Track Record</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-900" />
                  <span><strong>Page 5:</strong> Company Profile &amp; QR Connect</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => onPreview(formData)}
                className="w-full mt-3.5 py-2.5 px-3 bg-gradient-to-r from-brand-950 to-brand-900 hover:from-brand-900 hover:to-sky-900 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <Eye className="w-3.5 h-3.5 text-solar-warm" />
                <span>Open 5-Page A4 Proposal Preview</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

