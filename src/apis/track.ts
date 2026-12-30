import apiClient from './apiClient';
import axios from 'axios';
import { createImageFormData } from '@utils/image';
import { PostContestTrackRequestDto, GetContestTracksResponseDto } from '@dto/contestsDto';

export const getContestTracks = async (contestId: number): Promise<GetContestTracksResponseDto> => {
  const res = await apiClient.get<GetContestTracksResponseDto>(`/contests/${contestId}/tracks`);
  return res.data;
};

export const createContestTrack = async (contestId: number, payload: PostContestTrackRequestDto) => {
  const res = await apiClient.post(`/contests/${contestId}/tracks`, payload);
  return res.data;
};

export const updateContestTrack = async (contestId: number, trackId: number, payload: PostContestTrackRequestDto) => {
  const res = await apiClient.patch(`/contests/${contestId}/tracks/${trackId}`, payload);
  return res.data;
};

export const deleteContestTrack = async (contestId: number, trackId: number) => {
  const res = await apiClient.delete(`/contests/${contestId}/tracks/${trackId}`);
  return res.data;
};

const thumbnailPath = (contestId: number, trackId: number) => `/contests/${contestId}/tracks/${trackId}/thumbnail`;
export const getTrackThumbnail = async (contestId: number, trackId: number) => {
  try {
    const response = await apiClient.get<Blob>(thumbnailPath(contestId, trackId), { responseType: 'blob' });
    return response.status === 202 ? ('processing' as const) : response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};

export const changeTrackThumbnail = (contestId: number, trackId: number, file: File | null) =>
  file
    ? apiClient.post(thumbnailPath(contestId, trackId), createImageFormData(file), {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    : apiClient.delete(thumbnailPath(contestId, trackId));
