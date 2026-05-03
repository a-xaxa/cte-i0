from typing import Dict, Any

def project_mbti(ocean: Dict[str, float]) -> Dict[str, Any]:
    # Very simplified mapping
    # Extraversion -> E/I
    # Openness -> N/S
    # Agreeableness -> F/T (Reverse)
    # Conscientiousness -> J/P
    
    e_i = "E" if ocean["extraversion"] > 0.5 else "I"
    n_s = "N" if ocean["openness"] > 0.5 else "S"
    f_t = "F" if ocean["agreeableness"] > 0.5 else "T"
    j_p = "J" if ocean["conscientiousness"] > 0.5 else "P"
    
    return {
        "type": f"{e_i}{n_s}{f_t}{j_p}",
        "confidence": 0.75 # Placeholder
    }

def project_disc(ocean: Dict[str, float]) -> Dict[str, Any]:
    # Dominance (D), Influence (I), Steadiness (S), Conscientiousness (C)
    # Simplified quadrants based on Extraversion and Agreeableness
    e = ocean["extraversion"]
    a = ocean["agreeableness"]
    
    if e > 0.5 and a < 0.5:
        primary = "D"
    elif e > 0.5 and a >= 0.5:
        primary = "I"
    elif e <= 0.5 and a >= 0.5:
        primary = "S"
    else:
        primary = "C"
        
    return {
        "primary": primary,
        "confidence": 0.65
    }

def project_enneagram(ocean: Dict[str, float]) -> Dict[str, Any]:
    # Extremely simplified mapping for demonstration
    c = ocean["conscientiousness"]
    e = ocean["emotional_stability"]
    
    if c > 0.8:
        type_num = 1 # The Reformer
    elif e < 0.3:
        type_num = 4 # The Individualist
    elif ocean["extraversion"] > 0.8:
        type_num = 7 # The Enthusiast
    else:
        type_num = 9 # The Peacemaker
        
    return {
        "type": type_num,
        "confidence": 0.55
    }

def get_all_projections(ocean: Dict[str, float]) -> Dict[str, Any]:
    return {
        "mbti": project_mbti(ocean),
        "disc": project_disc(ocean),
        "enneagram": project_enneagram(ocean)
    }
