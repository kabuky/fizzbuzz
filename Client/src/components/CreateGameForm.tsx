import type { Game } from '@/types/Game';
import {
    createGameSchema,
    type CreateGameSchema
} from '../schemas/CreateGameSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    useForm,
    type SubmitHandler,
} from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL;

const CreateGameForm = () => {
    const [errors, setErrors] = useState<string[]>([]);

    const navigate = useNavigate();
    const methods = useForm<CreateGameSchema>({
        resolver: zodResolver(createGameSchema, undefined, {}),
        mode: 'onSubmit',
        defaultValues: {
            name: '',
            author: '',
            rules: []
        }
    });

    const handleAddGameRule = () => {
        const currentRules = methods.getValues('rules');
        const newRule = { divisor: 0, word: '' };
        methods.setValue('rules', [...currentRules, newRule]);
    };

    const handleChangeRule = (index: number, field: 'divisor' | 'word', value: string) => {
        const currentRules = methods.getValues('rules');
        const updatedRules = [...currentRules];
        updatedRules[index] = {
            ...updatedRules[index],
            [field]: field === 'divisor' ? parseInt(value, 10) : value
        };
        methods.setValue('rules', updatedRules);
    }

    const onSubmit: SubmitHandler<CreateGameSchema> = async (values) => {

        const response = await fetch(`${apiUrl}/api/games`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(values),
        });

        if (!response.ok) {
            if (response.status === 400) {
                setErrors([response.statusText]);
            } else {
                const error = await response.json();
                setErrors(error.errors);
                console.error('Error creating game:', error);
                return;
            }
        }

        // Go to game page
        const game = await response.json() as Game;

        navigate(`/games/${game.id}`, {

        })
    };

    const renderForm = () => {
        return (
            <form onSubmit={methods.handleSubmit(onSubmit)} className='flex flex-col gap-4 mt-15'>
                <div className='flex flex-row gap-4'>
                    <label>Name</label>
                    <input {...methods.register('name')} />
                    {methods.formState.errors.name && (
                        <span>{methods.formState.errors.name.message}</span>
                    )}
                </div>
                <div className='flex flex-row gap-4'>
                    <label>Author</label>
                    <input {...methods.register('author')} />
                    {methods.formState.errors.author && (
                        <span>{methods.formState.errors.author.message}</span>
                    )}
                </div>

                <h3>Game Rules</h3>
                {methods.watch('rules').map((rule, index) => (
                    <div key={index} className='flex flex-row gap-4'>
                        <div className='flex flex-col gap-2'>
                            <label>If divisible by</label>
                            <input
                                type="number"
                                value={rule.divisor}
                                onChange={(e) => handleChangeRule(index, 'divisor', e.target.value)}
                            />
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label>say</label>
                            <input
                                type="text"
                                value={rule.word}
                                onChange={(e) => handleChangeRule(index, 'word', e.target.value)}
                            />
                        </div>
                    </div>
                ))}
                <div className='flex flex-col gap-5'>
                    <button onClick={handleAddGameRule}>Add Rule</button>
                    <button type="submit">Create Game</button>
                </div>
                {errors.length > 0 && (
                    <div className='text-red-500'>
                        <h4>Errors:</h4>
                        <ul>
                            {errors.map((error, index) => (
                                <li key={index}>{error}</li>
                            ))}
                        </ul>
                    </div>
                )}

            </form>
        );
    }
    return (
        <>
            {renderForm()}
        </>
    )
}

export default CreateGameForm;