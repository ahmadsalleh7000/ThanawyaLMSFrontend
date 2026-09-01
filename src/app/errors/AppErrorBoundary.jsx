import { Component } from 'react';

export default class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Uncaught application error', error, info);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;

    const isArabic = document.documentElement.lang === 'ar';

    return (
      <main className="app-error-boundary" role="main">
        <section className="app-error-boundary__card" role="alert" aria-live="assertive">
          <span className="app-error-boundary__code" aria-hidden="true">
            {'{ ! }'}
          </span>
          <h1>{isArabic ? 'حدث خطأ غير متوقع' : 'Something went wrong'}</h1>
          <p>
            {isArabic
              ? 'لم نفقد بياناتك. حاول فتح الصفحة مرة أخرى.'
              : 'Your data is safe. Try opening the page again.'}
          </p>
          <div className="app-error-boundary__actions">
            <button className="button button-primary" type="button" onClick={this.reset}>
              {isArabic ? 'حاول مرة أخرى' : 'Try again'}
            </button>
            <a className="button button-secondary" href="/">
              {isArabic ? 'الصفحة الرئيسية' : 'Go home'}
            </a>
          </div>
        </section>
      </main>
    );
  }
}
