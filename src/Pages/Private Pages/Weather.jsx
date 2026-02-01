import React, { useEffect, useState } from 'react';

export default function Weather() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [city, setCity] = useState('');           // սկզբում դատարկ
    const [inputValue, setInputValue] = useState(''); // առանձին input-ի համար

    const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || '';

    // ------------------- Գեոլոկացիայի ֆունկցիա -------------------
    const getLocationAndLoad = () => {
        if (!navigator.geolocation) {
            setErr('Geolocation-ը չի աջակցվում այս բրաուզերում');
            setCity('Prague');
            loadWeather('Prague');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                console.log(latitude, longitude);
                console.log('sdfsdgsdg')
                try {
                    // AccuWeather-ի Location by geoposition API
                    const geoRes = await fetch(
                        `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${API_KEY}&q=${latitude},${longitude}`
                    );

                    if (!geoRes.ok) throw new Error('Չհաջողվեց գտնել գեոլոկացիայով');

                    const geoJson = await geoRes.json();
                    const foundCity = geoJson.EnglishName || geoJson.LocalizedName;

                    setCity(foundCity);
                    setInputValue(foundCity);
                    loadWeather(geoJson.Key); // ուղղակի locationKey-ով
                } catch (e) {
                    console.error(e);
                    setErr('Գեոլոկացիայով չստացվեց, ցույց ենք տալիս Prague-ը');
                    setCity('Prague');
                    setInputValue('Prague');
                    loadWeather('Prague');
                }
            },
            (error) => {
                console.warn('Geolocation error:', error);
                setErr('Թույլտվությունը մերժվել է կամ սխալ է տեղի ունեցել։ Օգտագործում ենք Prague');
                setCity('Prague');
                setInputValue('Prague');
                loadWeather('Prague');
            }
        );
    };

    // ------------------- Եղանակ բերելու ֆունկցիա -------------------
    const loadWeather = async (searchValue) => {
        setLoading(true);
        setErr(null);

        try {
            let locationKey;

            // Եթե արդեն ունենք locationKey (գեոլոկացիայի դեպքում)
            if (typeof searchValue === 'string' && searchValue.length > 10) {
                locationKey = searchValue;
            } else {
                // Որոնում քաղաքի անունով
                const locRes = await fetch(
                    `https://dataservice.accuweather.com/locations/v1/cities/search?apikey=${API_KEY}&q=${encodeURIComponent(searchValue)}`
                );
                if (!locRes.ok) throw new Error('Քաղաքի որոնումը ձախողվեց');
                const locJson = await locRes.json();
                if (!locJson.length) throw new Error('Քաղաքը չի գտնվել');
                locationKey = locJson[0].Key;
                // թարմացնում ենք input-ը գտնված քաղաքի անունով
                setInputValue(locJson[0].LocalizedName || locJson[0].EnglishName);
            }

            // Ընթացիկ եղանակ
            const condRes = await fetch(
                `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}?apikey=${API_KEY}`
            );
            if (!condRes.ok) throw new Error('Եղանակի տվյալները չեն բերվել');
            const condJson = await condRes.json();

            // Լոկացիայի տվյալները նորից բերում ենք գեղեցիկ անունների համար
            const locDetailsRes = await fetch(
                `https://dataservice.accuweather.com/locations/v1/${locationKey}?apikey=${API_KEY}`
            );
            const locDetails = locDetailsRes.ok ? await locDetailsRes.json() : null;

            setData({
                location: locDetails || { LocalizedName: inputValue, Country: { LocalizedName: '' } },
                current: condJson[0]
            });
        } catch (e) {
            setErr(e.message);
        } finally {
            setLoading(false);
        }
    };

    // ------------------- useEffect -------------------
    useEffect(() => {
        getLocationAndLoad(); // առաջին բեռնումը գեոլոկացիայով
    }, []);

    // ------------------- Ձևաչափի submit -------------------
    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            setCity(inputValue.trim());
            loadWeather(inputValue.trim());
        }
    };

    // ------------------- Render -------------------
    if (loading) return <div>Բեռնում է...</div>;
    if (err) return <div style={{ color: 'red' }}>Սխալ՝ {err}</div>;
    if (!data) return <div>Տվյալներ չկան</div>;

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px' }}>
            <h3>
                {data.location.LocalizedName || data.location.EnglishName}
                {data.location.Country && `, ${data.location.Country.LocalizedName}`}
            </h3>
            <p><strong>Ընթացիկ վիճակ՝</strong> {data.current.WeatherText}</p>
            <p><strong>Ջերմաստիճան՝</strong> {data.current.Temperature.Metric.Value} °{data.current.Temperature.Metric.Unit}</p>
            <p><strong>Թարմացվել է՝</strong> {new Date(data.current.LocalObservationDateTime).toLocaleString('hy-AM')}</p>

            <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Մուտքագրեք քաղաքի անունը..."
                    style={{ padding: '8px', width: '200px' }}
                />
                <button type="submit" style={{ padding: '8px 15px', marginLeft: '10px' }}>
                    Որոնել
                </button>
            </form>
        </div>
    );
}