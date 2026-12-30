import { useState } from 'react';
import { Link } from 'react-router-dom';
import ForceDirectedGraph from "./forcedirectedgraph"
import LanguageSwitcher from '../Translation/LanguageSwitcher';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import HeroBg from '../../css/images/hero-bg2.webp';

const TutorialPage = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const [activeTab, setActiveTab] = useState('wallet');

  return (
    <div 
      className={`tutorial-container ${language === 'fa' ? 'rtl' : 'ltr'}`}
      style={{
        backgroundImage: `url(${HeroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        minHeight:"100vh",
        maxHeight: '100vh'
      }}
    >
      {/* Header */}
      <header className="tutorial-header" style={{
       
        padding: '1rem 2rem',
        backdropFilter: 'blur(10px)'
      }}>
        <nav style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <Link to="/" className="logo" style={{
            color: '#fff',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            textDecoration: 'none'
          }}>{t.brandName}</Link>
          <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <LanguageSwitcher />
            <Link to="/auth/signin" className="auth-link" style={{
              color: '#fff',
              textDecoration: 'none',
              padding: '0.5rem 1rem'
            }}>{t.signin}</Link>
            <Link to="/auth/signup" className="auth-btn" style={{
           
              color: 'white',
              padding: '0.5rem 1.5rem',
              borderRadius: '4px',
              textDecoration: 'none',
              fontWeight: 'bold'
            }}>{t.signup}</Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="tutorial-main" style={{
        maxWidth: '1200px',
        margin: '2rem auto',
        padding: '2rem',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
      }}>
        <h1 className="tutorial-title" style={{
          textAlign: 'center',
          color: '#2c3e50',
          marginBottom: '2rem',
          fontSize: '2.2rem'
        }}>{t.tutorialTitle}</h1>
        
        {/* Tabs Navigation */}
        <div className="tutorial-tabs" style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '2rem',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <button 
            className={activeTab === 'wallet' ? 'active' : ''}
            onClick={() => setActiveTab('wallet')}
            style={{
              padding: '0.8rem 1.5rem',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'wallet' ? '#3498db' : '#ecf0f1',
              color: activeTab === 'wallet' ? 'white' : '#2c3e50',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
              minWidth: '200px'
            }}
          >
            {t.walletTutorial}
          </button>
          <button 
            className={activeTab === 'transaction' ? 'active' : ''}
            onClick={() => setActiveTab('transaction')}
            style={{
              padding: '0.8rem 1.5rem',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'transaction' ? '#3498db' : '#ecf0f1',
              color: activeTab === 'transaction' ? 'white' : '#2c3e50',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
              minWidth: '200px'
            }}
          >
            {t.transactionTutorial}
          </button>
          <button 
            className={activeTab === 'legal' ? 'active' : ''}
            onClick={() => setActiveTab('legal')}
            style={{
              padding: '0.8rem 1.5rem',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'legal' ? '#3498db' : '#ecf0f1',
              color: activeTab === 'legal' ? 'white' : '#2c3e50',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
              minWidth: '200px'
            }}
          >
            {t.legalInquiry}
          </button>
        </div>

        {/* Tab Content */}
        <div className="tutorial-content">
          {activeTab === 'wallet' && (
            <div className="tab-content" style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '2rem'
            }}>
              <div className="text-content">
                <h2 style={{ color: '#3498db', marginBottom: '1.5rem' }}>{t.walletGuideTitle}</h2>
                <ol className="steps" style={{
                  listStyleType: 'decimal',
                  paddingLeft: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}>
                  <li style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{t.walletStep1}</li>
                  <li style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{t.walletStep2}</li>
                  <li style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{t.walletStep3}</li>
                  <li style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{t.walletStep4}</li>
                </ol>
                <div className="graph-container-mobile" style={{ margin: '2rem 0', display: 'none' }}>
                  <ForceDirectedGraph simplified={true} />
                </div>
                <p className="note" style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1rem',
                  borderRadius: '6px',
                  borderLeft: '4px solid #3498db',
                  marginTop: '2rem'
                }}>{t.walletNote}</p>
              </div>
              <div className="graph-container" style={{
                marginTop: '2rem',
                height: '400px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                padding: '1rem'
              }}>
                <ForceDirectedGraph />
              </div>
            </div>
          )}

          {activeTab === 'transaction' && (
            <div className="tab-content">
              <h2 style={{ color: '#3498db', marginBottom: '1.5rem' }}>{t.transactionGuideTitle}</h2>
              <div className="video-container" style={{
                position: 'relative',
                paddingBottom: '56.25%',
                height: '0',
                overflow: 'hidden',
                marginBottom: '2rem',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <iframe 
                  src="https://www.youtube.com/embed/EXAMPLE" 
                  title={t.transactionVideoTitle}
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    width: '100%',
                    height: '100%',
                    border: 'none'
                  }}
                ></iframe>
              </div>
              <ul className="features" style={{
                listStyleType: 'none',
                padding: '0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}>
                <li style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.transactionFeature1}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>سیستم ما تمام تراکنش‌های شما را به صورت لحظه‌ای ردیابی و نمایش می‌دهد.</p>
                </li>
                <li style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.transactionFeature2}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>تمام تراکنش‌های گذشته شما به صورت طبقه‌بندی شده ذخیره می‌شود.</p>
                </li>
                <li style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.transactionFeature3}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>برای هر تراکنش جدید یا تغییر وضعیت، پیام هشدار دریافت خواهید کرد.</p>
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'legal' && (
            <div className="tab-content legal-content" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2rem'
            }}>
              <h2 style={{ color: '#3498db', marginBottom: '1rem' }}>{t.legalGuideTitle}</h2>
              <div className="legal-steps" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div className="legal-step" style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.legalStep1Title}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>{t.legalStep1Desc}</p>
                </div>
                <div className="legal-step" style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.legalStep2Title}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>{t.legalStep2Desc}</p>
                </div>
                <div className="legal-step" style={{
                  backgroundColor: '#f8f9fa',
                  padding: '1.5rem',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>{t.legalStep3Title}</h3>
                  <p style={{ color: '#7f8c8d', lineHeight: '1.6' }}>{t.legalStep3Desc}</p>
                </div>
              </div>
              <div className="legal-graph" style={{
                height: '400px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                padding: '1rem'
              }}>
                <ForceDirectedGraph legalMode={true} />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="tutorial-footer" style={{
        textAlign: 'center',
        padding: '1.5rem',
       
        color: 'white',
        marginTop: '2rem',
        backdropFilter: 'blur(10px)'
      }}>
        <p style={{ margin: '0' }}>
          {t.needHelp} 
          <Link to="/contact" style={{
            color: '#3498db',
            textDecoration: 'none',
            fontWeight: 'bold',
            marginRight: '0.5rem'
          }}>{t.contactSupport}</Link>
        </p>
      </footer>
    </div>
  );
};

export default TutorialPage;