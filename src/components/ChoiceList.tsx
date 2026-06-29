import { useState } from 'react';
import type { Spot } from '../data/spots';

type Props = {
  spots: Spot[];
  selectedSpotId: string | null;
  answers: Record<string, string>;
  onChoose: (choiceId: string) => void;
  onClear: () => void;
};

const categoryLabel = {
  all: 'すべて',
  attraction: 'アトラクション',
  restaurant: 'レストラン',
  shop: 'ショップ',
};

type ChoiceFilter = 'all' | Spot['category'];

export default function ChoiceList({ spots, selectedSpotId, answers, onChoose, onClear }: Props) {
  const selectedAnswer = selectedSpotId ? answers[selectedSpotId] : undefined;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ChoiceFilter>('all');
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSpots = spots.filter((spot) => {
    const text = `${spot.name} ${categoryLabel[spot.category]}`.toLowerCase();
    return (filter === 'all' || spot.category === filter) && text.includes(normalizedQuery);
  });

  return (
    <section className="choices-panel">
      <div className="choice-tabs" aria-label="選択肢カテゴリ">
        {(['all', 'attraction', 'restaurant', 'shop'] as ChoiceFilter[]).map((item) => (
          <button
            className={filter === item ? 'is-active' : ''}
            key={item}
            type="button"
            onClick={() => setFilter(item)}
          >
            {categoryLabel[item]}
          </button>
        ))}
      </div>
      <p className="guide-text">💡 地図または番号を選んでから、下の選択肢をクリックしてください</p>
      <div className="search-box">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="施設名で検索"
          type="search"
        />
      </div>
      <div className="choice-list" aria-label="選択肢一覧">
        <button className="choice-button clear-choice" disabled={!selectedSpotId} type="button" onClick={onClear}>
          選択解除
        </button>
        {filteredSpots.map((spot) => (
          <button
            className={`choice-button ${selectedAnswer === spot.id ? 'is-selected' : ''}`}
            disabled={!selectedSpotId}
            key={spot.id}
            type="button"
            onClick={() => onChoose(spot.id)}
          >
            <span>{spot.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
