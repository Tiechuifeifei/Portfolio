/* First-hello profile, mock vision results, and sprite matching.
   Asset ids come only from the five purchased coats. No model key lives here. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.MeowProfile = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const OPTIONS = {
    breed: ['British Shorthair', 'American Shorthair', 'Ragdoll', 'Persian', 'Siamese', 'Maine Coon', 'Mixed breed', 'Other', 'Not sure'],
    coat: ['White', 'Cream', 'Ginger', 'Blue-grey', 'Grey', 'Black', 'Brown', 'A mix of colours'],
    pattern: ['Solid', 'Tabby', 'Bicolour', 'Tuxedo', 'Calico', 'Tortoiseshell', 'Colourpoint'],
    eyes: ['Blue', 'Green', 'Yellow', 'Amber', 'Copper', 'Two different colours', 'Not sure'],
    nose: ['Pink', 'Black', 'Brown', 'Same as the coat', 'Not sure'],
    build: ['Slim', 'Medium', 'Round and fluffy', 'Not sure'],
    features: ['White paws', 'White chest', 'White belly', 'Other', 'Nothing else'],
    day: ['Mostly relaxing', 'A little bit of everything', 'Always on the move'],
    curiosity: ['Happy with familiar things', 'Curious from time to time', 'Everything needs investigating'],
    exploring: ['Has a favourite spot', 'Moves around occasionally', 'Loves wandering around'],
    around: ['Comes over whenever they feel like it', 'Loves being close', 'Enjoys watching from a distance', 'A bit of everything'],
    enjoys: ['Taking naps', 'Watching birds', 'Kneading', 'Grooming', 'Stretching', 'Climbing', 'Exploring', 'Sniffing things', 'Pawing at things', 'Zoomies', 'Rolling around', 'Other'],
    places: ['Sunny spots', 'Windowsills', 'Cardboard boxes', 'High places', 'Soft blankets', 'Beds', 'Sofas', 'Other'],
    toys: ['Toy mice', 'Feather toys', 'Balls', 'Strings', 'Springs', 'Cardboard boxes', 'Paper balls', 'Other'],
    foods: ['Chicken', 'Fish', 'Prawns', 'Tuna', 'Salmon', 'Cat treats', 'Other']
  };

  const ASSETS = [
    { id: 'cat01', label: 'Cat 01, brown' },
    { id: 'cat02', label: 'Cat 02, dark grey' },
    { id: 'cat03', label: 'Cat 03, ginger' },
    { id: 'cat04', label: 'Cat 04, blue-grey' },
    { id: 'cat05', label: 'Cat 05, black' }
  ];

  const COAT_ONE = {
    Ginger: 'cat03',
    'Blue-grey': 'cat04',
    Black: 'cat05',
    Brown: 'cat01'
  };

  function blank() {
    return {
      version: '1.2',
      id: '',
      status: 'in_progress',
      step: 'q0',
      name: '',
      gender: '',
      genderNext: '',
      hadPhoto: false,
      simulation: true,
      issue: '',
      editing: '',
      revising: false,
      assetId: '',
      assetExact: false,
      appearance: {
        breed: null,
        coat: null,
        pattern: null,
        eyes: null,
        nose: null,
        build: null,
        features: [],
        featureOther: '',
        quality: '',
        lighting: '',
        catCount: 0
      },
      answers: {
        day: '',
        curiosity: '',
        exploring: '',
        around: '',
        enjoys: [],
        enjoysOther: '',
        places: [],
        placesOther: '',
        toys: [],
        toysOther: '',
        foods: [],
        foodsOther: '',
        notes: ''
      }
    };
  }

  // 耳内两个点不提问。白猫用 07 的粉色；其他毛色沿用该造型上已经浅一档的那两个点。
  const EAR_PINK = [236, 154, 170];

  function earDotColor(coat) {
    if (coat === 'White') return EAR_PINK.slice();
    return null;
  }

  function assetById(id) {
    for (let i = 0; i < ASSETS.length; i++) if (ASSETS[i].id === id) return ASSETS[i];
    return null;
  }

  function specific(value) {
    return !!value && value !== 'Not sure';
  }

  function cleanLook(appearance) {
    const patternOk = !appearance.pattern || appearance.pattern === 'Solid' || appearance.pattern === 'Not sure';
    const features = appearance.features || [];
    const featureOk = features.length === 0 || (features.length === 1 && features[0] === 'Nothing else');
    return patternOk && featureOk && !specific(appearance.build);
  }

  function matchAppearance(appearance) {
    const coat = appearance && appearance.coat;
    if (COAT_ONE[coat]) {
      const asset = assetById(COAT_ONE[coat]);
      return { kind: 'one', exact: cleanLook(appearance), asset: asset, options: [asset] };
    }
    // 用户不选造型。对不上的毛色用 Yuumi 的纯色身体，也就是 Cat 02。
    const asset = assetById('cat02');
    return { kind: 'one', exact: coat === 'Grey' && cleanLook(appearance), asset: asset, options: [asset] };
  }

  function gapsFor(appearance, assetId) {
    const gaps = [];
    const coat = appearance.coat;
    if (coat === 'White' || coat === 'Cream' || coat === 'A mix of colours') gaps.push(coat.toLowerCase());
    if (appearance.pattern && appearance.pattern !== 'Solid' && appearance.pattern !== 'Not sure') {
      gaps.push(appearance.pattern.toLowerCase() + ' pattern');
    }
    if (specific(appearance.build)) gaps.push('build');
    const marks = (appearance.features || []).filter(function (item) { return item !== 'Nothing else'; });
    if (marks.length) gaps.push('the extra markings');
    if (!assetId) gaps.push('a confirmed coat');
    return gaps;
  }

  function sample(over) {
    return {
      simulation: true,
      image_quality: 'clear',
      lighting: 'ok',
      cat_count: 1,
      breed: null,
      coat_colour: 'Blue-grey',
      coat_pattern: 'Solid',
      eye_colour: 'Yellow',
      body_shape: 'Medium',
      distinctive_features: [],
      uncertain_fields: ['breed'],
      asset_id: null,
      wait: 0,
      note: over.note || ''
    };
  }

  function mockResult(scenario) {
    if (scenario === 'network') return { ok: false, reason: 'network' };
    if (scenario === 'failed') return { ok: false, reason: 'failed' };
    if (scenario === 'clear' || scenario === 'slow') {
      const result = sample({ note: 'Sample result, not from your photo.' });
      if (scenario === 'slow') result.wait = 1600;
      return { ok: true, result: result };
    }
    if (scenario === 'blur') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          image_quality: 'blurry',
          coat_colour: null,
          coat_pattern: null,
          eye_colour: null,
          body_shape: null,
          uncertain_fields: ['breed', 'coat_colour', 'coat_pattern', 'eye_colour', 'body_shape'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    if (scenario === 'dark') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          lighting: 'dark',
          coat_colour: null,
          coat_pattern: null,
          eye_colour: null,
          body_shape: null,
          uncertain_fields: ['breed', 'coat_colour', 'coat_pattern', 'eye_colour', 'body_shape'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    if (scenario === 'eyes') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          eye_colour: null,
          uncertain_fields: ['breed', 'eye_colour'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    if (scenario === 'coat') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          coat_colour: null,
          coat_pattern: null,
          body_shape: null,
          uncertain_fields: ['breed', 'coat_colour', 'coat_pattern', 'body_shape'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    if (scenario === 'multi') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          cat_count: 3,
          coat_colour: null,
          coat_pattern: null,
          eye_colour: null,
          body_shape: null,
          uncertain_fields: ['breed', 'coat_colour', 'coat_pattern', 'eye_colour', 'body_shape'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    if (scenario === 'nocat') {
      return {
        ok: true,
        result: Object.assign(sample({}), {
          cat_count: 0,
          image_quality: 'clear',
          coat_colour: null,
          coat_pattern: null,
          eye_colour: null,
          body_shape: null,
          breed: null,
          uncertain_fields: ['breed', 'coat_colour', 'coat_pattern', 'eye_colour', 'body_shape'],
          note: 'Sample result, not from your photo.'
        })
      };
    }
    return { ok: false, reason: 'failed' };
  }

  function applyResult(state, result) {
    const uncertain = result.uncertain_fields || [];
    function take(field, value) {
      state.appearance[field] = uncertain.indexOf(field === 'eyes' ? 'eye_colour' : field === 'build' ? 'body_shape' : field === 'coat' ? 'coat_colour' : field === 'pattern' ? 'coat_pattern' : field) >= 0 ? null : value;
    }
    take('breed', result.breed);
    take('coat', result.coat_colour);
    take('pattern', result.coat_pattern);
    take('eyes', result.eye_colour);
    take('build', result.body_shape);
    state.appearance.quality = result.image_quality || '';
    state.appearance.lighting = result.lighting || '';
    state.appearance.catCount = result.cat_count || 0;
    state.appearance.features = [];
    state.simulation = true;
    state.assetId = '';
    state.assetExact = false;
  }

  const BEHAVIOR = {
    day: { 'Mostly relaxing': 'more rest', 'A little bit of everything': 'mixed rest and moving', 'Always on the move': 'more moving' },
    curiosity: { 'Happy with familiar things': 'fewer sniff and paw beats', 'Curious from time to time': 'some sniff and paw beats', 'Everything needs investigating': 'more sniff and paw beats' },
    exploring: { 'Has a favourite spot': 'stays on one level', 'Moves around occasionally': 'changes level sometimes', 'Loves wandering around': 'changes level more often' },
    around: { 'Comes over whenever they feel like it': 'easy letter tone', 'Loves being close': 'close letter tone', 'Enjoys watching from a distance': 'quiet letter tone', 'A bit of everything': 'mixed letter tone' }
  };

  const CLIP_MAP = {
    'Taking naps': 'rest',
    'Kneading': 'knead',
    'Grooming': 'groom',
    'Stretching': 'stretch',
    'Climbing': 'wallclimb',
    'Exploring': 'stroll',
    'Sniffing things': 'sniff',
    'Pawing at things': 'pawing'
  };

  function behaviorHints(state) {
    const answers = state.answers;
    const clips = {};
    (answers.enjoys || []).forEach(function (item) {
      if (CLIP_MAP[item]) clips[item] = CLIP_MAP[item];
    });
    return {
      activity: BEHAVIOR.day[answers.day] || '',
      curiosity: BEHAVIOR.curiosity[answers.curiosity] || '',
      exploring: BEHAVIOR.exploring[answers.exploring] || '',
      letterTone: BEHAVIOR.around[answers.around] || '',
      clips: clips,
      lettersOnly: ['Watching birds', 'Zoomies', 'Rolling around', 'places', 'toys', 'foods', 'notes']
    };
  }

  return {
    OPTIONS: OPTIONS,
    ASSETS: ASSETS,
    blank: blank,
    assetById: assetById,
    earDotColor: earDotColor,
    matchAppearance: matchAppearance,
    gapsFor: gapsFor,
    mockResult: mockResult,
    applyResult: applyResult,
    behaviorHints: behaviorHints,
    looksExact: function (appearance) { return cleanLook(appearance || {}); }
  };
});
