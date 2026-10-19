import foundationAnimation from '../animations/foundation-track.json';
import advancedAnimation from '../animations/advanced-track.json';
import learningOrbitAnimation from '../animations/learning-orbit.json';
import journeyFlowAnimation from '../animations/journey-flow.json';
import trustNetworkAnimation from '../animations/trust-network.json';
import communityPathsAnimation from '../animations/community-paths.json';

const animations = {
  blue: foundationAnimation,
  violet: advancedAnimation,
  section: learningOrbitAnimation,
  journey: journeyFlowAnimation,
  trust: trustNetworkAnimation,
  community: communityPathsAnimation,
};

export default function GradeLottie({ tone, className = '' }) {
  const animation = animations[tone] ?? animations.section;

  return (
    <svg
      viewBox={`0 0 ${animation.w} ${animation.h}`}
      preserveAspectRatio="xMidYMid meet"
      className={`grade-lottie ${className}`}
      data-animation={animation.nm}
      aria-hidden="true"
    >
      {tone === 'journey' ? (
        <g className="grade-lottie-journey">
          <path className="journey-flow-path" d="M40 235C137 89 230 289 342 144S552 76 680 190" />
          <path
            className="journey-flow-path journey-flow-path-secondary"
            d="M28 278C159 168 247 315 374 218s203-111 320-21"
          />
          {[96, 250, 420, 616].map((cx, index) => (
            <g className={`journey-flow-node journey-flow-node-${index + 1}`} key={cx}>
              <circle cx={cx} cy={[177, 220, 104, 159][index]} r="22" />
              <text
                x={cx}
                y={[183, 226, 110, 165][index]}
                textAnchor="middle"
              >{`0${index + 1}`}</text>
            </g>
          ))}
        </g>
      ) : tone === 'trust' ? (
        <g className="grade-lottie-trust">
          <path
            className="trust-link"
            d="M96 104 244 180 372 82 508 194 638 112M244 180l96 100 168-86"
          />
          {[
            ['96', '104'],
            ['244', '180'],
            ['372', '82'],
            ['508', '194'],
            ['638', '112'],
            ['340', '280'],
          ].map(([cx, cy], index) => (
            <circle
              className={`trust-node trust-node-${index + 1}`}
              cx={cx}
              cy={cy}
              r={index === 2 ? 18 : 10}
              key={`${cx}-${cy}`}
            />
          ))}
          <g className="trust-check">
            <circle cx="372" cy="82" r="34" />
            <path d="m357 82 10 10 20-22" />
          </g>
        </g>
      ) : tone === 'community' ? (
        <g className="grade-lottie-community">
          <path className="community-path" d="M40 255C165 75 275 95 360 180s196 102 320-72" />
          <path
            className="community-path community-path-two"
            d="M42 105c126 151 239 111 318 49s196-57 320 102"
          />
          <g className="community-person community-student">
            <circle cx="185" cy="129" r="18" />
            <path d="M151 181c7-28 61-28 68 0" />
          </g>
          <g className="community-person community-parent">
            <circle cx="535" cy="198" r="18" />
            <path d="M501 250c7-28 61-28 68 0" />
          </g>
          <circle className="community-pulse" cx="360" cy="180" r="27" />
        </g>
      ) : tone === 'section' ? (
        <g className="grade-lottie-orbit">
          <path className="orbit-path" d="M86 180C150 62 276 34 360 108s207 55 274-37" />
          <path
            className="orbit-path orbit-path-secondary"
            d="M76 252c122-89 223-52 284 8s175 45 284-54"
          />
          <circle className="orbit-node orbit-node-one" cx="118" cy="132" r="12" />
          <circle className="orbit-node orbit-node-two" cx="267" cy="76" r="9" />
          <circle className="orbit-node orbit-node-three" cx="480" cy="151" r="11" />
          <circle className="orbit-node orbit-node-four" cx="615" cy="87" r="8" />
          <circle className="orbit-node orbit-node-five" cx="193" cy="230" r="8" />
          <circle className="orbit-node orbit-node-six" cx="560" cy="250" r="10" />
          <g className="orbit-code-mark">
            <circle cx="360" cy="180" r="52" />
            <path d="m344 164-18 16 18 16M376 164l18 16-18 16M370 151l-20 58" />
          </g>
        </g>
      ) : tone === 'blue' ? (
        <g className="grade-lottie-book">
          <rect x="24" y="31" width="72" height="58" rx="10" />
          <path d="M60 34v51M35 48h16M69 48h16M35 60h16M69 60h16" />
          <circle className="grade-lottie-spark" cx="92" cy="26" r="4" />
        </g>
      ) : (
        <g className="grade-lottie-terminal">
          <rect x="21" y="32" width="78" height="56" rx="10" />
          <path d="m43 53-9 7 9 7M75 53l9 7-9 7M67 47 53 73" />
          <circle className="grade-lottie-spark" cx="91" cy="27" r="4" />
        </g>
      )}
    </svg>
  );
}
