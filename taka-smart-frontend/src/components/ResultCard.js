import "./ResultCard.css";

function ResultCard({ result }) {
    return (
        <div className="result-card">
            <div className="result-header">
                <span className="result-icon">♻️</span>
                <div>
                    <h3>{result.category}</h3>
                    <p className="confidence-text">
                        Confidence: <strong>{result.confidence}</strong>
                    </p>
                </div>
            </div>

            {/* CONFIDENCE BAR */}
            <div className="confidence-bar">
                <div
                    className="confidence-fill"
                    style={{ width: result.confidence }}
                />
            </div>

            {/* DISPOSAL ADVICE */}
            <div className="result-advice">
                <h4>Recommended Action</h4>
                <p>{result.advice}</p>
            </div>

            {/* ECO IMPACT */}
            <div className="eco-impact">
                <span>🌍</span>
                <p>
                    Proper disposal helps reduce landfill waste and protects the environment.
                </p>
            </div>
        </div>
    );
}

export default ResultCard;

