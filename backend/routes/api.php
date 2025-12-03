<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FavoriteDishController;
use Illuminate\Support\Facades\Route;

Route::get('/ping', function () {
    return response()->json(['message' => 'pong']);
});

// Públicas
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Protegidas
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user',    [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/favorites',          [FavoriteDishController::class, 'index']);
    Route::post('/favorites',         [FavoriteDishController::class, 'store']);
    Route::delete('/favorites/{id}',  [FavoriteDishController::class, 'destroy']);
});


Route::post('/test', function () {
    return ['status' => 'POST works'];
});